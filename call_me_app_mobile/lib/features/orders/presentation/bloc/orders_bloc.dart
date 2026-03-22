import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../domain/entities/order.dart';
import '../../domain/repositories/order_repository.dart';

// ── Events ──
abstract class OrdersEvent extends Equatable {
  const OrdersEvent();
  @override
  List<Object?> get props => [];
}

class OrdersLoadRequested extends OrdersEvent {
  final String? status;
  const OrdersLoadRequested({this.status});
  @override
  List<Object?> get props => [status];
}

class OrdersLoadMore extends OrdersEvent {
  const OrdersLoadMore();
}

class OrderDetailLoadRequested extends OrdersEvent {
  final int orderId;
  const OrderDetailLoadRequested(this.orderId);
  @override
  List<Object?> get props => [orderId];
}

class OrderCancelRequested extends OrdersEvent {
  final int orderId;
  const OrderCancelRequested(this.orderId);
  @override
  List<Object?> get props => [orderId];
}

class OrderReorderRequested extends OrdersEvent {
  final int orderId;
  const OrderReorderRequested(this.orderId);
  @override
  List<Object?> get props => [orderId];
}

// ── States ──
abstract class OrdersState extends Equatable {
  const OrdersState();
  @override
  List<Object?> get props => [];
}

class OrdersInitial extends OrdersState {
  const OrdersInitial();
}

class OrdersLoading extends OrdersState {
  const OrdersLoading();
}

class OrdersLoaded extends OrdersState {
  final List<Order> orders;
  final bool hasMore;
  final bool isLoadingMore;
  final int currentPage;
  final String? activeFilter;

  const OrdersLoaded({
    required this.orders,
    this.hasMore = false,
    this.isLoadingMore = false,
    this.currentPage = 1,
    this.activeFilter,
  });

  OrdersLoaded copyWith({
    List<Order>? orders,
    bool? hasMore,
    bool? isLoadingMore,
    int? currentPage,
    String? activeFilter,
  }) {
    return OrdersLoaded(
      orders: orders ?? this.orders,
      hasMore: hasMore ?? this.hasMore,
      isLoadingMore: isLoadingMore ?? this.isLoadingMore,
      currentPage: currentPage ?? this.currentPage,
      activeFilter: activeFilter ?? this.activeFilter,
    );
  }

  @override
  List<Object?> get props => [
    orders,
    hasMore,
    isLoadingMore,
    currentPage,
    activeFilter,
  ];
}

class OrderDetailLoaded extends OrdersState {
  final Order order;
  const OrderDetailLoaded(this.order);
  @override
  List<Object?> get props => [order];
}

class OrdersError extends OrdersState {
  final String message;
  const OrdersError(this.message);
  @override
  List<Object?> get props => [message];
}

// ── Bloc ──
class OrdersBloc extends Bloc<OrdersEvent, OrdersState> {
  final OrderRepository repository;

  OrdersBloc({required this.repository}) : super(const OrdersInitial()) {
    on<OrdersLoadRequested>(_onLoadRequested);
    on<OrdersLoadMore>(_onLoadMore);
    on<OrderDetailLoadRequested>(_onDetailLoad);
    on<OrderCancelRequested>(_onCancel);
    on<OrderReorderRequested>(_onReorder);
  }

  Future<void> _onLoadRequested(
    OrdersLoadRequested event,
    Emitter<OrdersState> emit,
  ) async {
    emit(const OrdersLoading());
    final result = await repository.getOrders(page: 1, status: event.status);
    result.fold(
      (failure) => emit(OrdersError(failure.message)),
      (paginated) => emit(
        OrdersLoaded(
          orders: paginated.items,
          hasMore: paginated.currentPage < paginated.lastPage,
          currentPage: paginated.currentPage,
          activeFilter: event.status,
        ),
      ),
    );
  }

  Future<void> _onLoadMore(
    OrdersLoadMore event,
    Emitter<OrdersState> emit,
  ) async {
    if (state is! OrdersLoaded) return;
    final current = state as OrdersLoaded;
    if (current.isLoadingMore || !current.hasMore) return;

    emit(current.copyWith(isLoadingMore: true));

    final result = await repository.getOrders(
      page: current.currentPage + 1,
      status: current.activeFilter,
    );
    result.fold(
      (failure) => emit(current.copyWith(isLoadingMore: false)),
      (paginated) => emit(
        current.copyWith(
          orders: [...current.orders, ...paginated.items],
          hasMore: paginated.currentPage < paginated.lastPage,
          isLoadingMore: false,
          currentPage: paginated.currentPage,
        ),
      ),
    );
  }

  Future<void> _onDetailLoad(
    OrderDetailLoadRequested event,
    Emitter<OrdersState> emit,
  ) async {
    emit(const OrdersLoading());
    final result = await repository.getOrderById(event.orderId);
    result.fold(
      (failure) => emit(OrdersError(failure.message)),
      (order) => emit(OrderDetailLoaded(order)),
    );
  }

  Future<void> _onCancel(
    OrderCancelRequested event,
    Emitter<OrdersState> emit,
  ) async {
    final result = await repository.cancelOrder(event.orderId);
    result.fold(
      (failure) {
        // Emit error but keep current state
      },
      (_) {
        // Refresh order detail
        add(OrderDetailLoadRequested(event.orderId));
      },
    );
  }

  Future<void> _onReorder(
    OrderReorderRequested event,
    Emitter<OrdersState> emit,
  ) async {
    await repository.reorder(event.orderId);
  }
}
