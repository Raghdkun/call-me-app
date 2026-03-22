import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:call_me_app_mobile/l10n/app_localizations.dart';

import '../../../../core/widgets/app_button.dart';
import '../../../../core/widgets/loading_overlay.dart';
import '../../../../injection.dart';
import '../../../cart/presentation/bloc/cart_bloc.dart';
import '../bloc/checkout_bloc.dart';

class CheckoutScreen extends StatelessWidget {
  const CheckoutScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return BlocProvider(
      create: (context) {
        final cartState = context.read<CartBloc>().state;
        final bloc = CheckoutBloc(dio: getIt());
        if (cartState is CartLoaded) {
          bloc.add(CheckoutStarted(cartState.cart));
        }
        return bloc;
      },
      child: BlocConsumer<CheckoutBloc, CheckoutState>(
        listener: (context, state) {
          if (state is CheckoutSuccess) {
            context.read<CartBloc>().add(const CartLoadRequested());
            context.go('/order-confirm/${state.orderId}');
          }
          if (state is CheckoutError) {
            ScaffoldMessenger.of(
              context,
            ).showSnackBar(SnackBar(content: Text(state.message)));
          }
        },
        builder: (context, state) {
          return LoadingOverlay(
            isLoading: state is CheckoutSubmitting,
            message: l10n.processing,
            child: Scaffold(
              appBar: AppBar(title: Text(l10n.checkout)),
              body: state is CheckoutInProgress
                  ? Stepper(
                      currentStep: state.currentStep,
                      onStepContinue: () {
                        if (state.currentStep < 3) {
                          // Move to next step
                        }
                      },
                      onStepCancel: () {
                        if (state.currentStep > 0) {
                          // Move to previous step
                        }
                      },
                      steps: [
                        Step(
                          title: Text(l10n.shippingAddress),
                          content: _AddressStep(state: state),
                          isActive: state.currentStep >= 0,
                        ),
                        Step(
                          title: Text(l10n.shippingMethod),
                          content: _ShippingStep(state: state),
                          isActive: state.currentStep >= 1,
                        ),
                        Step(
                          title: Text(l10n.paymentMethod),
                          content: _PaymentStep(state: state),
                          isActive: state.currentStep >= 2,
                        ),
                        Step(
                          title: Text(l10n.reviewOrder),
                          content: _ReviewStep(state: state),
                          isActive: state.currentStep >= 3,
                        ),
                      ],
                    )
                  : const Center(child: CircularProgressIndicator()),
              bottomNavigationBar:
                  state is CheckoutInProgress && state.currentStep == 3
                  ? SafeArea(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: AppButton(
                          label: l10n.placeOrder,
                          onPressed: () {
                            context.read<CheckoutBloc>().add(
                              const CheckoutSubmitted(),
                            );
                          },
                        ),
                      ),
                    )
                  : null,
            ),
          );
        },
      ),
    );
  }
}

class _AddressStep extends StatelessWidget {
  final CheckoutInProgress state;
  const _AddressStep({required this.state});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          l10n.shippingAddress,
          style: Theme.of(context).textTheme.bodyLarge,
        ),
        const SizedBox(height: 8),
        // Placeholder for address list
        Card(
          child: ListTile(
            leading: const Icon(Icons.add_location),
            title: Text(l10n.addAddress),
            onTap: () {
              // TODO: Navigate to add address
            },
          ),
        ),
      ],
    );
  }
}

class _ShippingStep extends StatelessWidget {
  final CheckoutInProgress state;
  const _ShippingStep({required this.state});

  String _resolveShippingName(String nameKey, AppLocalizations l10n) {
    switch (nameKey) {
      case 'standardShipping':
        return l10n.standardShipping;
      case 'expressShipping':
        return l10n.expressShipping;
      default:
        return nameKey;
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    return Column(
      children: state.shippingMethods.map((method) {
        return RadioListTile<String>(
          value: method.id,
          groupValue: state.data.shippingMethod,
          onChanged: (value) {
            if (value != null) {
              context.read<CheckoutBloc>().add(
                CheckoutShippingMethodSelected(value),
              );
            }
          },
          title: Text(_resolveShippingName(method.name, l10n)),
          subtitle: Text(
            '\$${method.cost.toStringAsFixed(2)} - ${method.estimatedDays ?? ""}',
          ),
        );
      }).toList(),
    );
  }
}

class _PaymentStep extends StatelessWidget {
  final CheckoutInProgress state;
  const _PaymentStep({required this.state});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    return Column(
      children: [
        RadioListTile<String>(
          value: 'cod',
          groupValue: state.data.paymentMethod,
          onChanged: (value) {
            if (value != null) {
              context.read<CheckoutBloc>().add(
                CheckoutPaymentMethodSelected(value),
              );
            }
          },
          title: Text(l10n.cod),
          subtitle: Text(l10n.codDescription),
        ),
        RadioListTile<String>(
          value: 'stripe',
          groupValue: state.data.paymentMethod,
          onChanged: (value) {
            if (value != null) {
              context.read<CheckoutBloc>().add(
                CheckoutPaymentMethodSelected(value),
              );
            }
          },
          title: Text(l10n.creditCard),
          subtitle: Text(l10n.creditCardDescription),
        ),
      ],
    );
  }
}

class _ReviewStep extends StatelessWidget {
  final CheckoutInProgress state;
  const _ReviewStep({required this.state});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('${l10n.totalItems}: ${state.cart.itemCount}'),
        const SizedBox(height: 8),
        Text('${l10n.subtotal}: \$${state.cart.subtotal.toStringAsFixed(2)}'),
        if (state.cart.discount > 0)
          Text(
            '${l10n.discount}: -\$${state.cart.discount.toStringAsFixed(2)}',
          ),
        Text(
          '${l10n.total}: \$${state.cart.total.toStringAsFixed(2)}',
          style: Theme.of(context).textTheme.titleMedium,
        ),
      ],
    );
  }
}
