import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../domain/entities/cart.dart';
import '../../domain/repositories/cart_repository.dart';

// ── Events ──
abstract class CartEvent extends Equatable {
  const CartEvent();
  @override
  List<Object?> get props => [];
}

class CartLoadRequested extends CartEvent {
  const CartLoadRequested();
}

class CartAddItem extends CartEvent {
  final int productId;
  final int? variantId;
  final int quantity;

  const CartAddItem({
    required this.productId,
    this.variantId,
    this.quantity = 1,
  });

  @override
  List<Object?> get props => [productId, variantId, quantity];
}

class CartUpdateItem extends CartEvent {
  final int cartItemId;
  final int quantity;

  const CartUpdateItem({required this.cartItemId, required this.quantity});

  @override
  List<Object?> get props => [cartItemId, quantity];
}

class CartRemoveItem extends CartEvent {
  final int cartItemId;
  const CartRemoveItem(this.cartItemId);
  @override
  List<Object?> get props => [cartItemId];
}

class CartClearRequested extends CartEvent {
  const CartClearRequested();
}

class CartApplyCoupon extends CartEvent {
  final String code;
  const CartApplyCoupon(this.code);
  @override
  List<Object?> get props => [code];
}

class CartRemoveCoupon extends CartEvent {
  const CartRemoveCoupon();
}

// ── States ──
abstract class CartState extends Equatable {
  const CartState();
  @override
  List<Object?> get props => [];
}

class CartInitial extends CartState {
  const CartInitial();
}

class CartLoading extends CartState {
  const CartLoading();
}

class CartLoaded extends CartState {
  final Cart cart;
  final String? message;

  const CartLoaded(this.cart, {this.message});

  @override
  List<Object?> get props => [cart, message];
}

class CartError extends CartState {
  final String message;
  const CartError(this.message);
  @override
  List<Object?> get props => [message];
}

// ── Bloc ──
class CartBloc extends Bloc<CartEvent, CartState> {
  final CartRepository repository;

  CartBloc({required this.repository}) : super(const CartInitial()) {
    on<CartLoadRequested>(_onLoadRequested);
    on<CartAddItem>(_onAddItem);
    on<CartUpdateItem>(_onUpdateItem);
    on<CartRemoveItem>(_onRemoveItem);
    on<CartClearRequested>(_onClearRequested);
    on<CartApplyCoupon>(_onApplyCoupon);
    on<CartRemoveCoupon>(_onRemoveCoupon);
  }

  Future<void> _onLoadRequested(
    CartLoadRequested event,
    Emitter<CartState> emit,
  ) async {
    emit(const CartLoading());
    final result = await repository.getCart();
    result.fold(
      (failure) => emit(CartError(failure.message)),
      (cart) => emit(CartLoaded(cart)),
    );
  }

  Future<void> _onAddItem(CartAddItem event, Emitter<CartState> emit) async {
    final result = await repository.addToCart(
      productId: event.productId,
      variantId: event.variantId,
      quantity: event.quantity,
    );
    result.fold((failure) {
      if (state is CartLoaded) {
        emit(CartLoaded((state as CartLoaded).cart, message: failure.message));
      } else {
        emit(CartError(failure.message));
      }
    }, (cart) => emit(CartLoaded(cart, message: 'addedToCart')));
  }

  Future<void> _onUpdateItem(
    CartUpdateItem event,
    Emitter<CartState> emit,
  ) async {
    final result = await repository.updateCartItem(
      cartItemId: event.cartItemId,
      quantity: event.quantity,
    );
    result.fold((failure) {
      if (state is CartLoaded) {
        emit(CartLoaded((state as CartLoaded).cart, message: failure.message));
      }
    }, (cart) => emit(CartLoaded(cart)));
  }

  Future<void> _onRemoveItem(
    CartRemoveItem event,
    Emitter<CartState> emit,
  ) async {
    final result = await repository.removeFromCart(
      cartItemId: event.cartItemId,
    );
    result.fold((failure) {
      if (state is CartLoaded) {
        emit(CartLoaded((state as CartLoaded).cart, message: failure.message));
      }
    }, (cart) => emit(CartLoaded(cart)));
  }

  Future<void> _onClearRequested(
    CartClearRequested event,
    Emitter<CartState> emit,
  ) async {
    final result = await repository.clearCart();
    result.fold(
      (failure) => emit(CartError(failure.message)),
      (cart) => emit(CartLoaded(cart)),
    );
  }

  Future<void> _onApplyCoupon(
    CartApplyCoupon event,
    Emitter<CartState> emit,
  ) async {
    final result = await repository.applyCoupon(code: event.code);
    result.fold((failure) {
      if (state is CartLoaded) {
        emit(CartLoaded((state as CartLoaded).cart, message: failure.message));
      }
    }, (cart) => emit(CartLoaded(cart, message: 'couponApplied')));
  }

  Future<void> _onRemoveCoupon(
    CartRemoveCoupon event,
    Emitter<CartState> emit,
  ) async {
    final result = await repository.removeCoupon();
    result.fold((failure) {
      if (state is CartLoaded) {
        emit(CartLoaded((state as CartLoaded).cart, message: failure.message));
      }
    }, (cart) => emit(CartLoaded(cart)));
  }
}
