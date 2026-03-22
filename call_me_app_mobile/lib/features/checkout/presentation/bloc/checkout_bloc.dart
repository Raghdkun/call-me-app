import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:dio/dio.dart';

import '../../../../core/constants/api_constants.dart';
import '../../../../core/error/error_handler.dart';
import '../../../cart/domain/entities/cart.dart';
import '../../domain/entities/checkout.dart';

// ── Events ──
abstract class CheckoutEvent extends Equatable {
  const CheckoutEvent();
  @override
  List<Object?> get props => [];
}

class CheckoutStarted extends CheckoutEvent {
  final Cart cart;
  const CheckoutStarted(this.cart);
  @override
  List<Object?> get props => [cart];
}

class CheckoutAddressSelected extends CheckoutEvent {
  final int addressId;
  const CheckoutAddressSelected(this.addressId);
  @override
  List<Object?> get props => [addressId];
}

class CheckoutShippingMethodSelected extends CheckoutEvent {
  final String method;
  const CheckoutShippingMethodSelected(this.method);
  @override
  List<Object?> get props => [method];
}

class CheckoutPaymentMethodSelected extends CheckoutEvent {
  final String method;
  const CheckoutPaymentMethodSelected(this.method);
  @override
  List<Object?> get props => [method];
}

class CheckoutNotesChanged extends CheckoutEvent {
  final String notes;
  const CheckoutNotesChanged(this.notes);
  @override
  List<Object?> get props => [notes];
}

class CheckoutSubmitted extends CheckoutEvent {
  const CheckoutSubmitted();
}

// ── States ──
abstract class CheckoutState extends Equatable {
  const CheckoutState();
  @override
  List<Object?> get props => [];
}

class CheckoutInitial extends CheckoutState {
  const CheckoutInitial();
}

class CheckoutInProgress extends CheckoutState {
  final Cart cart;
  final CheckoutData data;
  final List<ShippingMethod> shippingMethods;
  final int currentStep; // 0: address, 1: shipping, 2: payment, 3: review

  const CheckoutInProgress({
    required this.cart,
    this.data = const CheckoutData(),
    this.shippingMethods = const [],
    this.currentStep = 0,
  });

  CheckoutInProgress copyWith({
    Cart? cart,
    CheckoutData? data,
    List<ShippingMethod>? shippingMethods,
    int? currentStep,
  }) {
    return CheckoutInProgress(
      cart: cart ?? this.cart,
      data: data ?? this.data,
      shippingMethods: shippingMethods ?? this.shippingMethods,
      currentStep: currentStep ?? this.currentStep,
    );
  }

  @override
  List<Object?> get props => [cart, data, shippingMethods, currentStep];
}

class CheckoutSubmitting extends CheckoutState {
  const CheckoutSubmitting();
}

class CheckoutSuccess extends CheckoutState {
  final String orderId;
  final String? paymentUrl;

  const CheckoutSuccess({required this.orderId, this.paymentUrl});

  @override
  List<Object?> get props => [orderId, paymentUrl];
}

class CheckoutError extends CheckoutState {
  final String message;
  const CheckoutError(this.message);
  @override
  List<Object?> get props => [message];
}

// ── Bloc ──
class CheckoutBloc extends Bloc<CheckoutEvent, CheckoutState> {
  final Dio dio;

  CheckoutBloc({required this.dio}) : super(const CheckoutInitial()) {
    on<CheckoutStarted>(_onStarted);
    on<CheckoutAddressSelected>(_onAddressSelected);
    on<CheckoutShippingMethodSelected>(_onShippingSelected);
    on<CheckoutPaymentMethodSelected>(_onPaymentSelected);
    on<CheckoutNotesChanged>(_onNotesChanged);
    on<CheckoutSubmitted>(_onSubmitted);
  }

  void _onStarted(CheckoutStarted event, Emitter<CheckoutState> emit) {
    emit(
      CheckoutInProgress(
        cart: event.cart,
        shippingMethods: const [
          ShippingMethod(
            id: 'standard',
            name: 'standardShipping',
            cost: 5.0,
            estimatedDays: '5-7 days',
          ),
          ShippingMethod(
            id: 'express',
            name: 'expressShipping',
            cost: 15.0,
            estimatedDays: '1-2 days',
          ),
        ],
      ),
    );
  }

  void _onAddressSelected(
    CheckoutAddressSelected event,
    Emitter<CheckoutState> emit,
  ) {
    if (state is! CheckoutInProgress) return;
    final current = state as CheckoutInProgress;
    emit(
      current.copyWith(
        data: current.data.copyWith(addressId: event.addressId),
        currentStep: 1,
      ),
    );
  }

  void _onShippingSelected(
    CheckoutShippingMethodSelected event,
    Emitter<CheckoutState> emit,
  ) {
    if (state is! CheckoutInProgress) return;
    final current = state as CheckoutInProgress;
    emit(
      current.copyWith(
        data: current.data.copyWith(shippingMethod: event.method),
        currentStep: 2,
      ),
    );
  }

  void _onPaymentSelected(
    CheckoutPaymentMethodSelected event,
    Emitter<CheckoutState> emit,
  ) {
    if (state is! CheckoutInProgress) return;
    final current = state as CheckoutInProgress;
    emit(
      current.copyWith(
        data: current.data.copyWith(paymentMethod: event.method),
        currentStep: 3,
      ),
    );
  }

  void _onNotesChanged(
    CheckoutNotesChanged event,
    Emitter<CheckoutState> emit,
  ) {
    if (state is! CheckoutInProgress) return;
    final current = state as CheckoutInProgress;
    emit(current.copyWith(data: current.data.copyWith(notes: event.notes)));
  }

  Future<void> _onSubmitted(
    CheckoutSubmitted event,
    Emitter<CheckoutState> emit,
  ) async {
    if (state is! CheckoutInProgress) return;
    final current = state as CheckoutInProgress;

    emit(const CheckoutSubmitting());

    try {
      final response = await dio.post(
        ApiConstants.checkoutProcess,
        data: current.data.toJson(),
      );
      final data = response.data['data'] as Map<String, dynamic>;

      emit(
        CheckoutSuccess(
          orderId: data['order_id']?.toString() ?? '',
          paymentUrl: data['payment_url'] as String?,
        ),
      );
    } catch (e) {
      final failure = ErrorHandler.handleException(e);
      emit(CheckoutError(failure.message));
    }
  }
}
