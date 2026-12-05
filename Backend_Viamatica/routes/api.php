<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\UserImportController;


// Route::get('/user', function (Request $request) {
//     return $request->user();
// })->middleware('auth:sanctum');

// Route::middleware('auth:api')->post(
//     '/usuarios',
//     [UserController::class, 'store']
// );

Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware('auth:api')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::post('/usuarios', [UserController::class, 'store']);
    Route::post('/usuarios/importar', [UserImportController::class, 'importar']);
    Route::get('/usuarios/{user}/sesiones',[UserController::class, 'historialSesiones']);
    Route::get('/usuarios', [UserController::class, 'index']);
    Route::get('/usuarios/{user}', [UserController::class, 'show']);
    Route::patch('/usuarios/{user}', [UserController::class, 'update']);
    Route::delete('/usuarios/{user}', [UserController::class, 'destroy']);
    Route::get('/dashboard/estadisticas', [DashboardController::class, 'estadisticas']);
    Route::patch('/usuarios/{user}/estado', [UserController::class, 'actualizarEstado']);
});
