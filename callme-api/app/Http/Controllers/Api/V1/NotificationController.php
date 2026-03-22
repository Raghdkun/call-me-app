<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\DeviceToken;
use App\Models\Notification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $userId = $request->attributes->get('user_id');

        $notifications = Notification::forUser($userId)
            ->when($request->boolean('unread'), fn ($q) => $q->unread())
            ->when($request->input('type'), fn ($q, $type) => $q->where('type', $type))
            ->latest()
            ->paginate($request->input('per_page', 20));

        return $this->paginated($notifications);
    }

    public function markAsRead(Request $request, string $id): JsonResponse
    {
        $userId = $request->attributes->get('user_id');

        $notification = Notification::forUser($userId)->findOrFail($id);
        $notification->markAsRead();

        return $this->success($notification);
    }

    public function markAllRead(Request $request): JsonResponse
    {
        $userId = $request->attributes->get('user_id');

        Notification::forUser($userId)
            ->unread()
            ->update(['read_at' => now()]);

        return $this->success(['message' => 'All notifications marked as read']);
    }

    public function unreadCount(Request $request): JsonResponse
    {
        $userId = $request->attributes->get('user_id');
        $count = Notification::forUser($userId)->unread()->count();

        return $this->success(['count' => $count]);
    }

    public function registerDevice(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'token' => 'required|string',
            'platform' => 'required|in:ios,android,web',
            'device_name' => 'nullable|string|max:255',
        ]);

        $userId = $request->attributes->get('user_id');

        $deviceToken = DeviceToken::updateOrCreate(
            ['user_id' => $userId, 'token' => $validated['token']],
            ['platform' => $validated['platform'], 'device_name' => $validated['device_name'] ?? null, 'is_active' => true]
        );

        return $this->created($deviceToken);
    }

    public function unregisterDevice(Request $request): JsonResponse
    {
        $request->validate(['token' => 'required|string']);
        $userId = $request->attributes->get('user_id');

        DeviceToken::where('user_id', $userId)
            ->where('token', $request->input('token'))
            ->update(['is_active' => false]);

        return $this->noContent();
    }
}
