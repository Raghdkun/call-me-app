import 'package:equatable/equatable.dart';

class LandingSection extends Equatable {
  final String
  type; // featured_products, new_arrivals, top_rated, categories, brands, banners
  final String title;
  final List<dynamic> items;

  const LandingSection({
    required this.type,
    required this.title,
    required this.items,
  });

  @override
  List<Object?> get props => [type, title, items];
}
