<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Opcion extends Model
{
    protected $table = 'opciones';

    protected $fillable = ['nombre_opcion'];

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(
            Rol::class,
            'rol_rolopciones',
            'opcion_id',
            'rol_id'
        );
    }
}