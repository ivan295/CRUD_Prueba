<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Rol extends Model
{
    protected $table = 'rol';

    protected $fillable = ['rol_name'];

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(
            User::class,
            'rol_usuarios',
            'rol_id',
            'user_id'
        );
    }

    public function opciones(): BelongsToMany
    {
        return $this->belongsToMany(
            Opcion::class,
            'rol_rolopciones',
            'rol_id',
            'opcion_id'
        );
    }
}