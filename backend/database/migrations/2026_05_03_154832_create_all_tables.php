<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // 1. Tables without foreign keys first
        Schema::create('etablissements', function (Blueprint $table) {
            $table->id();
            $table->string('nom');
            $table->string('adresse')->nullable();
            $table->string('telephone')->nullable();
            $table->string('email')->nullable();
            $table->string('logo')->nullable();
            $table->timestamps();
        });

        Schema::create('fournisseurs', function (Blueprint $table) {
            $table->id();
            $table->string('nom');
            $table->string('contact')->nullable();
            $table->string('email')->nullable();
            $table->string('telephone')->nullable();
            $table->text('adresse')->nullable();
            $table->string('ville')->nullable();
            $table->string('pays')->default('Maroc');
            $table->string('site_web')->nullable();
            $table->enum('statut', ['actif', 'inactif'])->default('actif');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('nom');
            $table->string('code')->unique();
            $table->string('icone')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // 2. Users table (depends on etablissements)
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->enum('role', ['admin', 'technicien', 'utilisateur'])->default('utilisateur');
            $table->string('telephone')->nullable();
            $table->string('avatar')->nullable();
            $table->foreignId('etablissement_id')->nullable()->constrained()->onDelete('set null');
            $table->boolean('actif')->default(true);
            $table->timestamp('last_login_at')->nullable();
            $table->rememberToken();
            $table->timestamps();
        });

        // 3. Tables that depend on etablissements
        Schema::create('salles', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('etablissement_id');
            $table->string('nom');
            $table->string('code')->unique();
            $table->string('type')->default('salle_de_classe');
            $table->integer('capacite')->default(0);
            $table->string('batiment')->nullable();
            $table->string('etage')->nullable();
            $table->enum('statut', ['active', 'inactive', 'en_travaux'])->default('active');
            $table->text('description')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        // 4. Materiels table (depends on categories, salles, fournisseurs)
        Schema::create('materiels', function (Blueprint $table) {
            $table->id();
            $table->string('nom');
            $table->string('reference')->unique();
            $table->string('numero_serie')->nullable();
            $table->unsignedBigInteger('categorie_id');
            $table->unsignedBigInteger('salle_id')->nullable();
            $table->unsignedBigInteger('fournisseur_id')->nullable();
            $table->enum('etat', ['neuf', 'bon', 'moyen', 'mauvais', 'hors_service'])->default('bon');
            $table->enum('statut', ['disponible', 'affecte', 'en_reparation', 'retire'])->default('disponible');
            $table->integer('quantite')->default(1);
            $table->integer('quantite_disponible')->default(1);
            $table->decimal('prix_achat', 10, 2)->nullable();
            $table->date('date_achat')->nullable();
            $table->date('date_garantie')->nullable();
            $table->string('image')->nullable();
            $table->text('description')->nullable();
            $table->text('remarque')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        // 5. Tables that depend on users and materiels
        Schema::create('affectations', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('materiel_id');
            $table->unsignedBigInteger('salle_id')->nullable();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('beneficiaire_id')->nullable();
            $table->integer('quantite')->default(1);
            $table->date('date_affectation');
            $table->date('date_retour_prevue')->nullable();
            $table->date('date_retour_effective')->nullable();
            $table->enum('statut', ['en_cours', 'retourne', 'en_retard'])->default('en_cours');
            $table->text('motif')->nullable();
            $table->text('observations')->nullable();
            $table->timestamps();
        });

        Schema::create('approvisionnements', function (Blueprint $table) {
            $table->id();
            $table->string('reference')->unique();
            $table->unsignedBigInteger('fournisseur_id');
            $table->unsignedBigInteger('user_id');
            $table->date('date_commande');
            $table->date('date_livraison')->nullable();
            $table->enum('statut', ['en_attente', 'livre', 'partiel', 'annule'])->default('en_attente');
            $table->decimal('montant_total', 12, 2)->default(0);
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('reservations', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('materiel_id');
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('salle_id')->nullable();
            $table->dateTime('date_debut');
            $table->dateTime('date_fin');
            $table->enum('statut', ['en_attente', 'approuvee', 'refusee', 'annulee', 'terminee'])->default('en_attente');
            $table->text('motif')->nullable();
            $table->text('commentaire_admin')->nullable();
            $table->timestamps();
        });

        Schema::create('historiques', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('action');
            $table->string('entite_type');
            $table->unsignedBigInteger('entite_id');
            $table->string('entite_nom');
            $table->json('anciennes_valeurs')->nullable();
            $table->json('nouvelles_valeurs')->nullable();
            $table->string('ip_address')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->string('titre');
            $table->text('message');
            $table->string('type')->default('info');
            $table->string('lien')->nullable();
            $table->boolean('lue')->default(false);
            $table->timestamp('lue_at')->nullable();
            $table->timestamps();
        });

        // 6. Junction table
        Schema::create('approvisionnement_materiels', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('approvisionnement_id');
            $table->unsignedBigInteger('materiel_id')->nullable();
            $table->string('designation');
            $table->integer('quantite');
            $table->decimal('prix_unitaire', 10, 2)->default(0);
            $table->decimal('total', 10, 2)->default(0);
        });

        // 7. Now add foreign key constraints
        Schema::table('salles', function (Blueprint $table) {
            $table->foreign('etablissement_id')->references('id')->on('etablissements')->onDelete('cascade');
        });

        Schema::table('materiels', function (Blueprint $table) {
            $table->foreign('categorie_id')->references('id')->on('categories')->onDelete('restrict');
            $table->foreign('salle_id')->references('id')->on('salles')->onDelete('set null');
            $table->foreign('fournisseur_id')->references('id')->on('fournisseurs')->onDelete('set null');
        });

        Schema::table('affectations', function (Blueprint $table) {
            $table->foreign('materiel_id')->references('id')->on('materiels')->onDelete('cascade');
            $table->foreign('salle_id')->references('id')->on('salles')->onDelete('set null');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('beneficiaire_id')->references('id')->on('users')->onDelete('set null');
        });

        Schema::table('approvisionnements', function (Blueprint $table) {
            $table->foreign('fournisseur_id')->references('id')->on('fournisseurs')->onDelete('restrict');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
        });

        Schema::table('approvisionnement_materiels', function (Blueprint $table) {
            $table->foreign('approvisionnement_id')->references('id')->on('approvisionnements')->onDelete('cascade');
            $table->foreign('materiel_id')->references('id')->on('materiels')->onDelete('set null');
        });

        Schema::table('reservations', function (Blueprint $table) {
            $table->foreign('materiel_id')->references('id')->on('materiels')->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('salle_id')->references('id')->on('salles')->onDelete('set null');
        });

        Schema::table('historiques', function (Blueprint $table) {
            $table->foreign('user_id')->references('id')->on('users')->onDelete('set null');
        });

        Schema::table('notifications', function (Blueprint $table) {
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('approvisionnement_materiels');
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('historiques');
        Schema::dropIfExists('reservations');
        Schema::dropIfExists('approvisionnements');
        Schema::dropIfExists('affectations');
        Schema::dropIfExists('materiels');
        Schema::dropIfExists('salles');
        Schema::dropIfExists('users');
        Schema::dropIfExists('categories');
        Schema::dropIfExists('fournisseurs');
        Schema::dropIfExists('etablissements');
    }
};
