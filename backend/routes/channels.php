<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id && (bool) $user->is_admin;
});

Broadcast::channel('admin.notifications', function ($user) {
    return (bool) $user->is_admin;
});
