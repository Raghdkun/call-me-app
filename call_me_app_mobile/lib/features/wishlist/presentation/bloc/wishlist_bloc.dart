import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../domain/entities/wishlist_item.dart';
import '../../domain/repositories/wishlist_repository.dart';

// ── Events ──
abstract class WishlistEvent extends Equatable {
  const WishlistEvent();
  @override
  List<Object?> get props => [];
}

class WishlistLoadRequested extends WishlistEvent {
  const WishlistLoadRequested();
}

class WishlistToggleItem extends WishlistEvent {
  final int productId;
  const WishlistToggleItem(this.productId);
  @override
  List<Object?> get props => [productId];
}

class WishlistRemoveItem extends WishlistEvent {
  final int productId;
  const WishlistRemoveItem(this.productId);
  @override
  List<Object?> get props => [productId];
}

// ── States ──
abstract class WishlistState extends Equatable {
  const WishlistState();
  @override
  List<Object?> get props => [];
}

class WishlistInitial extends WishlistState {
  const WishlistInitial();
}

class WishlistLoading extends WishlistState {
  const WishlistLoading();
}

class WishlistLoaded extends WishlistState {
  final List<WishlistItem> items;
  final Set<int> productIds;
  final String? message;

  WishlistLoaded({required this.items, Set<int>? productIds, this.message})
    : productIds = productIds ?? items.map((e) => e.productId).toSet();

  bool isInWishlist(int productId) => productIds.contains(productId);

  @override
  List<Object?> get props => [items, productIds, message];
}

class WishlistError extends WishlistState {
  final String message;
  const WishlistError(this.message);
  @override
  List<Object?> get props => [message];
}

// ── Bloc ──
class WishlistBloc extends Bloc<WishlistEvent, WishlistState> {
  final WishlistRepository repository;

  WishlistBloc({required this.repository}) : super(const WishlistInitial()) {
    on<WishlistLoadRequested>(_onLoadRequested);
    on<WishlistToggleItem>(_onToggleItem);
    on<WishlistRemoveItem>(_onRemoveItem);
  }

  Future<void> _onLoadRequested(
    WishlistLoadRequested event,
    Emitter<WishlistState> emit,
  ) async {
    emit(const WishlistLoading());
    final result = await repository.getWishlist();
    result.fold(
      (failure) => emit(WishlistError(failure.message)),
      (items) => emit(WishlistLoaded(items: items)),
    );
  }

  Future<void> _onToggleItem(
    WishlistToggleItem event,
    Emitter<WishlistState> emit,
  ) async {
    if (state is WishlistLoaded) {
      final current = state as WishlistLoaded;
      final isInList = current.isInWishlist(event.productId);

      // Optimistic update
      if (isInList) {
        final updatedItems = current.items
            .where((e) => e.productId != event.productId)
            .toList();
        final updatedIds = Set<int>.from(current.productIds)
          ..remove(event.productId);
        emit(
          WishlistLoaded(
            items: updatedItems,
            productIds: updatedIds,
            message: 'removedFromWishlist',
          ),
        );

        final result = await repository.removeFromWishlist(event.productId);
        result.fold((_) {
          // Revert on failure
          emit(
            WishlistLoaded(
              items: current.items,
              productIds: current.productIds,
            ),
          );
        }, (_) {});
      } else {
        final updatedIds = Set<int>.from(current.productIds)
          ..add(event.productId);
        emit(
          WishlistLoaded(
            items: current.items,
            productIds: updatedIds,
            message: 'addedToWishlist',
          ),
        );

        final result = await repository.addToWishlist(event.productId);
        result.fold(
          (_) {
            // Revert on failure
            emit(
              WishlistLoaded(
                items: current.items,
                productIds: current.productIds,
              ),
            );
          },
          (_) {
            // Refresh to get full item data
            add(const WishlistLoadRequested());
          },
        );
      }
    } else {
      // Not loaded yet, just try to add
      await repository.addToWishlist(event.productId);
    }
  }

  Future<void> _onRemoveItem(
    WishlistRemoveItem event,
    Emitter<WishlistState> emit,
  ) async {
    if (state is! WishlistLoaded) return;
    final current = state as WishlistLoaded;

    // Optimistic remove
    final updatedItems = current.items
        .where((e) => e.productId != event.productId)
        .toList();
    final updatedIds = Set<int>.from(current.productIds)
      ..remove(event.productId);
    emit(WishlistLoaded(items: updatedItems, productIds: updatedIds));

    final result = await repository.removeFromWishlist(event.productId);
    result.fold(
      (_) => emit(
        WishlistLoaded(items: current.items, productIds: current.productIds),
      ),
      (_) {},
    );
  }
}
