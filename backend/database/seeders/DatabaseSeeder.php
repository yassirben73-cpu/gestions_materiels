<?php
// database/seeders/DatabaseSeeder.php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Etablissement;
use App\Models\Salle;
use App\Models\Fournisseur;
use App\Models\Categorie;
use App\Models\Materiel;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Désactiver les contraintes FK pendant le seed
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');

        // Vider les tables dans l'ordre inverse des dépendances
        DB::table('materiels')->truncate();
        DB::table('salles')->truncate();
        DB::table('fournisseurs')->truncate();
        DB::table('categories')->truncate();
        DB::table('users')->truncate();
        DB::table('etablissements')->truncate();

        // Réactiver les contraintes FK
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        // 1. Établissement (doit être créé EN PREMIER)
        $etab = Etablissement::create([
            'nom'       => 'École Nationale Supérieure',
            'adresse'   => '123 Avenue Mohammed V',
            'telephone' => '05 35 00 00 00',
            'email'     => 'contact@ens.ma',
        ]);

        // 2. Utilisateurs (dépendent de etablissement_id)
        User::create([
            'name'             => 'Admin Principal',
            'email'            => 'admin@ens.ma',
            'password'         => Hash::make('password'),
            'role'             => 'admin',
            'etablissement_id' => $etab->id,
            'actif'            => true,
        ]);

        User::create([
            'name'             => 'Ahmed Technicien',
            'email'            => 'technicien@ens.ma',
            'password'         => Hash::make('password'),
            'role'             => 'technicien',
            'etablissement_id' => $etab->id,
            'actif'            => true,
        ]);

        User::create([
            'name'             => 'Sara Utilisateur',
            'email'            => 'user@ens.ma',
            'password'         => Hash::make('password'),
            'role'             => 'utilisateur',
            'etablissement_id' => $etab->id,
            'actif'            => true,
        ]);

        // 3. Catégories
        $cats = [
            ['nom' => 'Informatique',   'code' => 'INFO', 'icone' => 'bi-laptop'],
            ['nom' => 'Réseau',         'code' => 'NET',  'icone' => 'bi-router'],
            ['nom' => 'Audiovisuel',    'code' => 'AV',   'icone' => 'bi-camera-video'],
            ['nom' => 'Mobilier',       'code' => 'MOB',  'icone' => 'bi-table'],
            ['nom' => 'Électroménager', 'code' => 'ELEC', 'icone' => 'bi-plug'],
            ['nom' => 'Imprimerie',     'code' => 'IMP',  'icone' => 'bi-printer'],
        ];
        foreach ($cats as $cat) Categorie::create($cat);

        // 4. Salles (dépendent de etablissement_id)
        $salles = [
            ['etablissement_id' => $etab->id, 'nom' => 'Laboratoire Informatique 1', 'code' => 'LI-01',   'type' => 'laboratoire',    'capacite' => 30,  'batiment' => 'A', 'etage' => 'RDC', 'statut' => 'active'],
            ['etablissement_id' => $etab->id, 'nom' => 'Laboratoire Informatique 2', 'code' => 'LI-02',   'type' => 'laboratoire',    'capacite' => 25,  'batiment' => 'A', 'etage' => '1er', 'statut' => 'active'],
            ['etablissement_id' => $etab->id, 'nom' => 'Salle de Cours 101',         'code' => 'SC-101',  'type' => 'salle_de_classe','capacite' => 40,  'batiment' => 'B', 'etage' => 'RDC', 'statut' => 'active'],
            ['etablissement_id' => $etab->id, 'nom' => 'Amphithéâtre Principal',     'code' => 'AMP-01',  'type' => 'amphi',          'capacite' => 200, 'batiment' => 'C', 'etage' => 'RDC', 'statut' => 'active'],
            ['etablissement_id' => $etab->id, 'nom' => 'Bureau Direction',           'code' => 'BUR-DIR', 'type' => 'bureau',         'capacite' => 5,   'batiment' => 'D', 'etage' => '2ème','statut' => 'active'],
        ];
        foreach ($salles as $s) Salle::create($s);

        // 5. Fournisseurs
        $fournisseurs = [
            ['nom' => 'Tech Solutions Maroc', 'contact' => 'Karim Alami',  'email' => 'contact@techsol.ma', 'telephone' => '06 61 00 00 01', 'ville' => 'Casablanca', 'statut' => 'actif'],
            ['nom' => 'Informatique Pro',     'contact' => 'Nadia Benali', 'email' => 'info@infopro.ma',    'telephone' => '06 61 00 00 02', 'ville' => 'Rabat',      'statut' => 'actif'],
            ['nom' => 'Bureau Office',        'contact' => 'Omar Tazi',    'email' => 'vente@bureau.ma',    'telephone' => '06 61 00 00 03', 'ville' => 'Fès',        'statut' => 'actif'],
        ];
        foreach ($fournisseurs as $f) Fournisseur::create($f);

        // 6. Matériels (dépendent de categorie, salle, fournisseur)
        $catInfo = Categorie::where('code', 'INFO')->first();
        $catAV   = Categorie::where('code', 'AV')->first();
        $catNet  = Categorie::where('code', 'NET')->first();
        $catImp  = Categorie::where('code', 'IMP')->first();
        $salle1  = Salle::where('code', 'LI-01')->first();
        $salle2  = Salle::where('code', 'LI-02')->first();
        $salleA  = Salle::where('code', 'AMP-01')->first();
        $fourn1  = Fournisseur::first();

        $materiels = [
            [
                'nom' => 'PC Bureau HP', 'reference' => 'PC-HP-001',
                'categorie_id' => $catInfo->id, 'salle_id' => $salle1->id,
                'fournisseur_id' => $fourn1->id,
                'etat' => 'bon', 'statut' => 'disponible',
                'quantite' => 20, 'quantite_disponible' => 18,
                'prix_achat' => 8500, 'date_achat' => '2023-09-01', 'date_garantie' => '2026-09-01',
            ],
            [
                'nom' => 'Laptop Dell Inspiron', 'reference' => 'LAP-DELL-001',
                'categorie_id' => $catInfo->id, 'salle_id' => $salle2->id,
                'fournisseur_id' => $fourn1->id,
                'etat' => 'bon', 'statut' => 'disponible',
                'quantite' => 15, 'quantite_disponible' => 15,
                'prix_achat' => 12000, 'date_achat' => '2023-06-15', 'date_garantie' => '2026-06-15',
            ],
            [
                'nom' => 'Projecteur Epson', 'reference' => 'PROJ-EPS-001',
                'categorie_id' => $catAV->id, 'salle_id' => $salleA->id,
                'fournisseur_id' => $fourn1->id,
                'etat' => 'bon', 'statut' => 'disponible',
                'quantite' => 5, 'quantite_disponible' => 5,
                'prix_achat' => 6500, 'date_achat' => '2022-01-10', 'date_garantie' => '2025-01-10',
            ],
            [
                'nom' => 'Switch Cisco 24 ports', 'reference' => 'SW-CISCO-001',
                'categorie_id' => $catNet->id, 'salle_id' => $salle1->id,
                'etat' => 'bon', 'statut' => 'disponible',
                'quantite' => 3, 'quantite_disponible' => 3,
                'prix_achat' => 9000, 'date_achat' => '2023-01-20',
            ],
            [
                'nom' => 'Imprimante HP LaserJet', 'reference' => 'IMP-HP-001',
                'categorie_id' => $catImp->id, 'salle_id' => $salle1->id,
                'etat' => 'moyen', 'statut' => 'en_reparation',
                'quantite' => 2, 'quantite_disponible' => 0,
                'prix_achat' => 3500, 'date_achat' => '2021-05-20',
            ],
        ];
        foreach ($materiels as $m) Materiel::create($m);
    }
}