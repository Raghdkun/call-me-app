import '../../domain/entities/review.dart';

class ReviewModel extends Review {
  const ReviewModel({
    required super.id,
    required super.userId,
    required super.userName,
    super.userAvatar,
    required super.rating,
    super.comment,
    required super.createdAt,
  });

  factory ReviewModel.fromJson(Map<String, dynamic> json) {
    return ReviewModel(
      id: json['id'] as int,
      userId: json['user_id'] as int,
      userName: json['user'] != null
          ? (json['user'] as Map<String, dynamic>)['name'] as String
          : json['user_name'] as String? ?? 'User',
      userAvatar: json['user'] != null
          ? (json['user'] as Map<String, dynamic>)['avatar'] as String?
          : json['user_avatar'] as String?,
      rating: json['rating'] as int,
      comment: json['comment'] as String?,
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }
}
