# Mes Appareils — cartes Lovelace animées pour Home Assistant

Des cartes **100 % maison**, en illustrations **photo-réalistes animées** (vapeur, bulles, flux d'air, énergie pulsante selon l'appareil), avec repli SVG dessiné à la main, pour suivre
l'état, la consommation et la température de tes appareils dans Home Assistant.
Aucune dépendance, aucun code repris d'ailleurs : tout est fait ici, pour durer.

![Aperçu des cartes](preview.png)

## 🧪 Page de test en ligne

**[▶ Essayer les 66 cartes dans ton navigateur](https://yod-g.github.io/Mes-appareils/demo.html)**

Toutes les cartes avec des données simulées : recherche, filtres par catégorie,
thème clair/sombre, curseurs pour régler puissance, température, humidité,
progression… et le journal des actions de chaque carte. Aucune installation,
rien n'est envoyé à ton Home Assistant.


## Ce que ça fait

- **66 appareils photo-réalistes animés, de face et fond transparent** : l'image s'anime vraiment quand l'appareil est en marche, avec l'animation propre à chaque appareil : le linge tourne dans le tambour, le flux d'air froid descend de la clim, les poissons nagent dans l'aquarium, le volet s'enroule, la porte de garage s'ouvre en panneaux, les pales du ventilateur tournent. Éteint, rien devant l'appareil, image fixe et assombrie.
- **Porte de garage, portail et volet** : fondu de la version fermée vers la
  version ouverte selon la position réelle de l'entité cover.
- **État en direct** : en marche / au repos, déduit de l'entité ou du seuil de
  puissance que tu règles.
- **Chiffres utiles** : puissance (W), énergie (kWh), coût (€), température,
  progression ou batterie (%), temps restant, état de porte.
- **Commandes intégrées** selon l'appareil : allumer/éteindre, luminosité et
  couleur des ampoules, position des volets, température cible…
- **Éditeur visuel** : tout se configure dans l'interface Home Assistant,
  sans écrire de YAML.


## Installation

### Via HACS (dépôt personnalisé)

1. Ouvre **HACS → Interface → ⋮ → Dépôts personnalisés**.
2. Ajoute `https://github.com/Yod-g/Mes-appareils` avec le type **Plugin**.
3. Clique sur **Télécharger**, puis recharge ton navigateur.

### Manuellement

1. Copie `mes-appareils-card.js` dans le dossier `www` de ta configuration.
2. Ajoute la ressource `/local/mes-appareils-card.js` en type **Module JavaScript**
   (Paramètres → Tableaux de bord → ⋮ → Ressources).

## Utilisation

Ajoute une carte **Mes appareils** depuis l'éditeur visuel et choisis ton
appareil dans la liste. En YAML, ça donne par exemple :

```yaml
type: custom:mes-appareils-card
appliance: washer
name: Lave-linge
entity: switch.prise_lave_linge
power: sensor.prise_lave_linge_power
energy: sensor.prise_lave_linge_energy
threshold: 10
```

Chaque appareil existe aussi en carte dédiée, par exemple
`custom:mes-appareils-washer-card`, `custom:mes-appareils-linkytempo-card`
ou `custom:mes-appareils-djcontroller-card`.

## Options

| Option | Description |
|---|---|
| `appliance` | Type d'appareil (voir la liste ci-dessus) |
| `name` | Nom affiché (facultatif) |
| `entity` | Entité principale : état, prise, lumière, volet… |
| `power` | Capteur de puissance en watts |
| `energy` | Capteur d'énergie en kWh |
| `cost` | Capteur de coût en euros |
| `temperature` | Capteur de température |
| `door` | Capteur de porte (`binary_sensor`) |
| `progress` | Progression ou batterie en % |
| `remaining` | Temps restant |
| `tempo_today` / `tempo_tomorrow` | Couleurs Tempo (carte Linky Tempo) |
| `hc` | Heures creuses / pleines (carte Linky Tempo) |
| `threshold` | Seuil de puissance « en marche » en watts |
| `hide_controls` | Masquer les commandes |
| `style` | `photo` (défaut, photo-réaliste animé) ou `svg` (illustration dessinée) |

## Philosophie

Des illustrations photo-réalistes sans marque, animées en WebP, un repli SVG
dessiné à la main si l'image ne charge pas, et des animations qui se mettent
en pause quand l'appareil est à l'arrêt en respectant
`prefers-reduced-motion`. Fait pour ma maison, partagé pour les autres.

## Nouveautés du 29 décembre 2026

- Images refaites **de face, fond transparent**, sans arrière-plan.
- **Catégories** : les 66 appareils rangés en 10 catégories, dans l'éditeur visuel et ci-dessous.
- **Animations vidéo réalistes créées de A à Z** : lave-linge, clim, aquarium, volet, porte de garage et ventilateur déjà en vraie vidéo détourée ; les autres appareils suivent par lots.
- Capteur de température type Sonoff : les vraies valeurs s'affichent dans l'écran de l'image.

- Illustrations photo-réalistes pour les 59 appareils, sans marque
- Vraies animations : rotations localisées, vapeur, bulles, eau, énergie
- Porte de garage, portail et volet ouverts en fondu selon la position
- Option `style: photo|svg`, repli SVG automatique
- Installée et vérifiée sur un Home Assistant réel (dashboard maison)
## Catégories

### Électroménager

| Appareil | Clé `appliance:` |
|---|---|
| Lave-linge | `washer` |
| Sèche-linge | `dryer` |
| Lave-vaisselle | `dishwasher` |
| Réfrigérateur | `fridge` |
| Congélateur | `freezer` |
| Robot aspirateur | `vacuum` |
| Déshumidificateur | `dehumidifier` |
| Purificateur d'air | `airpurifier` |
| Adoucisseur d'eau | `watersoftener` |

### Cuisine

| Appareil | Clé `appliance:` |
|---|---|
| Four | `oven` |
| Micro-ondes | `microwave` |
| Plaque à induction | `hob` |
| Cafetière | `coffee` |
| Hotte aspirante | `hood` |
| Air fryer | `airfryer` |

### Énergie et solaire

| Appareil | Clé `appliance:` |
|---|---|
| Compteur Linky | `linky` |
| Linky offre Tempo | `linkytempo` |
| Batterie solaire | `solarbattery` |
| Panneaux solaires | `solarpanels` |
| Onduleur solaire | `inverter` |
| Borne de recharge | `evcharger` |
| Voiture électrique | `evcar` |
| Prise connectée | `smartplug` |
| Chargeur d’outils | `toolcharger` |

### Chauffage et clim

| Appareil | Clé `appliance:` |
|---|---|
| Climatisation | `ac` |
| Pompe à chaleur | `heatpump` |
| Chaudière | `boiler` |
| Ballon thermodynamique | `waterheater` |
| Radiateur | `radiator` |
| Sèche-serviettes | `towelrail` |
| Poêle à granulés | `pelletstove` |
| Thermostat | `thermostat` |
| VMC | `vmc` |
| Ventilateur | `fan` |
| Spa / jacuzzi | `spa` |

### Lumière

| Appareil | Clé `appliance:` |
|---|---|
| Ampoule | `bulb` |
| Ampoule colorée | `colorbulb` |

### Ouvrants

| Appareil | Clé `appliance:` |
|---|---|
| Volet électrique | `shutter` |
| Porte de garage | `garagedoor` |
| Portail | `gate` |
| Serrure connectée | `smartlock` |

### Multimédia et gaming

| Appareil | Clé `appliance:` |
|---|---|
| Téléviseur | `tv` |
| Console de jeux | `console` |
| Contrôleur DJ | `djcontroller` |
| PC fixe | `pc` |
| Baie homelab | `homelab` |
| Enceinte connectée | `speaker` |
| Vidéoprojecteur | `projector` |
| Imprimante 3D | `printer` |

### Sécurité

| Appareil | Clé `appliance:` |
|---|---|
| Caméra extérieure | `camera` |
| Sonnette vidéo | `doorbell` |
| Détecteur de fumée | `smokedetector` |

### Extérieur et jardin

| Appareil | Clé `appliance:` |
|---|---|
| Robot tondeuse | `mower` |
| Pompe de piscine | `poolpump` |
| Nettoyeur haute pression | `pressurewasher` |
| Arrosage automatique | `watering` |
| Aquarium | `aquarium` |
| Poubelle jaune / tri | `trashbin` |
| Poubelle noire / ordures ménagères | `trashbinblack` |
| Imprimante 3D | `printer3d` |
| Détecteur de fuite d'eau | `leakdetector` |
| Piscine | `pool` |
| Boîte aux lettres | `mailbox` |

### Capteurs et divers

| Appareil | Clé `appliance:` |
|---|---|
| Capteur température / humidité | `tempsensor` |
| Station météo | `weatherstation` |
| Appareil générique | `generic` |

