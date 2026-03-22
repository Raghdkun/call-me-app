import 'package:bloc_test/bloc_test.dart';
import 'package:dartz/dartz.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';

import 'package:call_me_app_mobile/core/error/failures.dart';
import 'package:call_me_app_mobile/features/currency/domain/entities/currency.dart';
import 'package:call_me_app_mobile/features/currency/domain/entities/exchange_rate.dart';
import 'package:call_me_app_mobile/features/currency/domain/repositories/currency_repository.dart';
import 'package:call_me_app_mobile/features/currency/presentation/bloc/currency_bloc.dart';

class MockCurrencyRepository extends Mock implements CurrencyRepository {}

void main() {
  late CurrencyBloc bloc;
  late MockCurrencyRepository mockRepository;

  const testCurrencies = [
    Currency(
      id: 1,
      code: 'USD',
      name: 'US Dollar',
      nameAr: 'دولار أمريكي',
      symbol: '\$',
      symbolAr: '\$',
      decimalDigits: 2,
      isBase: true,
      isActive: true,
      position: 'before',
    ),
    Currency(
      id: 2,
      code: 'SYR',
      name: 'Syrian Pound',
      nameAr: 'ليرة سورية',
      symbol: 'S£',
      symbolAr: 'ل.س',
      decimalDigits: 0,
      isBase: false,
      isActive: true,
      position: 'after',
    ),
  ];

  const testExchangeRates = ExchangeRateData(
    base: 'USD',
    rates: {'SYR': 14500.0, 'USD': 1.0},
    source: 'market',
    fetchedAt: '2025-01-15T10:00:00Z',
  );

  setUp(() {
    mockRepository = MockCurrencyRepository();
    bloc = CurrencyBloc(repository: mockRepository);
  });

  tearDown(() {
    bloc.close();
  });

  test('initial state is CurrencyInitial', () {
    expect(bloc.state, const CurrencyInitial());
  });

  group('CurrencyLoadRequested', () {
    blocTest<CurrencyBloc, CurrencyState>(
      'emits [CurrencyLoading, CurrencyLoaded] when load succeeds',
      build: () {
        when(
          () => mockRepository.getDisplayCurrency(),
        ).thenAnswer((_) async => 'USD');
        when(
          () => mockRepository.getCurrencies(),
        ).thenAnswer((_) async => const Right(testCurrencies));
        when(
          () => mockRepository.getExchangeRates(base: any(named: 'base')),
        ).thenAnswer((_) async => const Right(testExchangeRates));
        return CurrencyBloc(repository: mockRepository);
      },
      act: (bloc) => bloc.add(const CurrencyLoadRequested()),
      expect: () => [
        const CurrencyLoading(),
        isA<CurrencyLoaded>()
            .having((s) => s.currencies.length, 'currencies count', 2)
            .having((s) => s.displayCurrency, 'displayCurrency', 'USD')
            .having((s) => s.exchangeRates, 'has rates', isNotNull),
      ],
      verify: (_) {
        verify(() => mockRepository.getDisplayCurrency()).called(1);
        verify(() => mockRepository.getCurrencies()).called(1);
      },
    );

    blocTest<CurrencyBloc, CurrencyState>(
      'emits [CurrencyLoading, CurrencyError] when currencies fail',
      build: () {
        when(
          () => mockRepository.getDisplayCurrency(),
        ).thenAnswer((_) async => 'USD');
        when(
          () => mockRepository.getCurrencies(),
        ).thenAnswer((_) async => const Left(ServerFailure('Server error')));
        when(
          () => mockRepository.getExchangeRates(base: any(named: 'base')),
        ).thenAnswer((_) async => const Left(ServerFailure('Server error')));
        return CurrencyBloc(repository: mockRepository);
      },
      act: (bloc) => bloc.add(const CurrencyLoadRequested()),
      expect: () => [
        const CurrencyLoading(),
        isA<CurrencyError>().having(
          (s) => s.message,
          'message',
          'Failed to load currencies',
        ),
      ],
    );
  });

  group('CurrencyDisplayChanged', () {
    blocTest<CurrencyBloc, CurrencyState>(
      'changes display currency to SYR',
      build: () {
        when(
          () => mockRepository.setDisplayCurrency(any()),
        ).thenAnswer((_) async {});
        return CurrencyBloc(repository: mockRepository);
      },
      seed: () => const CurrencyLoaded(
        currencies: testCurrencies,
        exchangeRates: testExchangeRates,
        displayCurrency: 'USD',
      ),
      act: (bloc) => bloc.add(const CurrencyDisplayChanged('SYR')),
      expect: () => [
        isA<CurrencyLoaded>().having(
          (s) => s.displayCurrency,
          'displayCurrency',
          'SYR',
        ),
      ],
      verify: (_) {
        verify(() => mockRepository.setDisplayCurrency('SYR')).called(1);
      },
    );
  });

  group('CurrencyShowDualToggled', () {
    blocTest<CurrencyBloc, CurrencyState>(
      'toggles showDualPrices from true to false',
      build: () => CurrencyBloc(repository: mockRepository),
      seed: () => const CurrencyLoaded(
        currencies: testCurrencies,
        exchangeRates: testExchangeRates,
        displayCurrency: 'USD',
        showDualPrices: true,
      ),
      act: (bloc) => bloc.add(const CurrencyShowDualToggled()),
      expect: () => [
        isA<CurrencyLoaded>().having(
          (s) => s.showDualPrices,
          'showDualPrices',
          false,
        ),
      ],
    );

    blocTest<CurrencyBloc, CurrencyState>(
      'toggles showDualPrices from false to true',
      build: () => CurrencyBloc(repository: mockRepository),
      seed: () => const CurrencyLoaded(
        currencies: testCurrencies,
        exchangeRates: testExchangeRates,
        displayCurrency: 'USD',
        showDualPrices: false,
      ),
      act: (bloc) => bloc.add(const CurrencyShowDualToggled()),
      expect: () => [
        isA<CurrencyLoaded>().having(
          (s) => s.showDualPrices,
          'showDualPrices',
          true,
        ),
      ],
    );
  });

  group('CurrencyRefreshRates', () {
    const updatedRates = ExchangeRateData(
      base: 'USD',
      rates: {'SYR': 15000.0, 'USD': 1.0},
      source: 'market',
      fetchedAt: '2025-01-15T12:00:00Z',
    );

    blocTest<CurrencyBloc, CurrencyState>(
      'updates exchange rates on refresh',
      build: () {
        when(
          () => mockRepository.getExchangeRates(base: any(named: 'base')),
        ).thenAnswer((_) async => const Right(updatedRates));
        return CurrencyBloc(repository: mockRepository);
      },
      seed: () => const CurrencyLoaded(
        currencies: testCurrencies,
        exchangeRates: testExchangeRates,
        displayCurrency: 'USD',
      ),
      act: (bloc) => bloc.add(const CurrencyRefreshRates()),
      expect: () => [
        isA<CurrencyLoaded>().having(
          (s) => s.exchangeRates?.rates['SYR'],
          'updated SYR rate',
          15000.0,
        ),
      ],
    );

    blocTest<CurrencyBloc, CurrencyState>(
      'keeps existing rates on refresh failure',
      build: () {
        when(
          () => mockRepository.getExchangeRates(base: any(named: 'base')),
        ).thenAnswer((_) async => const Left(NetworkFailure()));
        return CurrencyBloc(repository: mockRepository);
      },
      seed: () => const CurrencyLoaded(
        currencies: testCurrencies,
        exchangeRates: testExchangeRates,
        displayCurrency: 'USD',
      ),
      act: (bloc) => bloc.add(const CurrencyRefreshRates()),
      expect: () => [], // No state change — keeps old rates
    );
  });

  group('CurrencyLoaded helpers', () {
    const loadedState = CurrencyLoaded(
      currencies: testCurrencies,
      exchangeRates: testExchangeRates,
      displayCurrency: 'USD',
    );

    test('activeCurrency returns USD', () {
      expect(loadedState.activeCurrency?.code, 'USD');
    });

    test('syrRate returns 14500', () {
      expect(loadedState.syrRate, 14500.0);
    });

    test('formatUSD formats correctly', () {
      expect(loadedState.formatUSD(29.99), '\$29.99');
    });

    test('toSYR converts correctly', () {
      expect(loadedState.toSYR(1.0), 14500.0);
    });

    test('formatSYR formats correctly', () {
      final result = loadedState.formatSYR(14500);
      expect(result, contains('14'));
      expect(result, contains('ل.س'));
    });

    test('copyWith preserves unchanged fields', () {
      final copy = loadedState.copyWith(displayCurrency: 'SYR');
      expect(copy.displayCurrency, 'SYR');
      expect(copy.currencies, testCurrencies);
      expect(copy.showDualPrices, true);
    });
  });

  group('ExchangeRateData.convert', () {
    test('same currency returns same amount', () {
      expect(testExchangeRates.convert(100, 'USD', 'USD'), 100);
    });

    test('converts from base to target', () {
      expect(testExchangeRates.convert(1, 'USD', 'SYR'), 14500);
    });

    test('converts from target to base', () {
      expect(testExchangeRates.convert(14500, 'SYR', 'USD'), 1.0);
    });

    test('handles zero amount', () {
      expect(testExchangeRates.convert(0, 'USD', 'SYR'), 0);
    });
  });
}
