# Mes Appareils — cartes Lovelace animées pour Home Assistant

Des cartes **100 % maison**, en illustrations **photo-réalistes animées** (vapeur, bulles, flux d'air, énergie pulsante selon l'appareil), avec repli SVG dessiné à la main, pour suivre
l'état, la consommation et la température de tes appareils dans Home Assistant.
Aucune dépendance, aucun code repris d'ailleurs : tout est fait ici, pour durer.

![Aperçu des cartes](preview.png)


## Ce que ça fait

- **59 appareils photo-réalistes animés** : l'image s'anime vraiment quand
  l'appareil est en marche (le linge tourne dans le tambour, le ventilateur
  de la pompe à chaleur tourne, les jogs du contrôleur DJ tournent, la vapeur
  monte du four, les bulles remontent dans l'aquarium, l'énergie pulse autour
  de la voiture en charge…). Éteint, l'image est fixe et assombrie.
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

## Appareils disponibles

| Catégorie | Appareils |
|---|---|
| Linge | Lave-linge, sèche-linge |
| Cuisine | Lave-vaisselle, frigo, congélateur, four, micro-ondes, plaque de cuisson, machine à café, hotte, air fryer |
| Chauffage & eau | Ballon d'eau chaude, radiateur, sèche-serviettes, climatiseur, pompe à chaleur, chaudière |
| Air | VMC, ventilateur, déshumidificateur |
| Énergie | Linky, Linky Tempo, batterie solaire, borne de recharge VE, voiture électrique, prise connectée |
| Maison | Ampoule, ampoule couleur, volet, porte de garage, portail, aquarium, arrosage automatique |
| Multimédia & gaming | Téléviseur, enceinte connectée, vidéoprojecteur, console de jeux, contrôleur DJ, PC, homelab |
| Sécurité & maison | Détecteur de fumée, caméra extérieure, sonnette vidéo, serrure connectée, thermostat, station météo, purificateur d'air, spa, poêle à granulés, panneaux solaires, onduleur solaire, adoucisseur d'eau |
| Extérieur & atelier | Pompe de piscine, aspirateur robot, tondeuse robot, nettoyeur haute pression, chargeur d'outils, imprimante 3D |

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

- Illustrations photo-réalistes pour les 59 appareils, sans marque
- Vraies animations : rotations localisées, vapeur, bulles, eau, énergie
- Porte de garage, portail et volet ouverts en fondu selon la position
- Option `style: photo|svg`, repli SVG automatique
- Installée et vérifiée sur un Home Assistant réel (dashboard maison)
## Catégories

### Électroménager

| Appareil | Clé `appliance:` |
|---|---|
| washer | `washer` |
| dryer | `dryer` |
| dishwasher | `dishwasher` |
| fridge | `fridge` |
| freezer | `freezer` |
| vacuum | `vacuum` |
| dehumidifier | `dehumidifier` |
| airpurifier | `airpurifier` |
| watersoftener | `watersoftener` |

### Cuisine

| Appareil | Clé `appliance:` |
|---|---|
| oven | `oven` |
| microwave | `microwave` |
| hob | `hob` |
| coffee | `coffee` |
| hood | `hood` |
| airfryer | `airfryer` |

### Énergie et solaire

| Appareil | Clé `appliance:` |
|---|---|
| linky | `linky` |
| linkytempo | `linkytempo` |
| solarbattery | `solarbattery` |
| solarpanels | `solarpanels` |
| inverter | `inverter` |
| evcharger | `evcharger` |
| evcar | `evcar` |
| smartplug | `smartplug` |
| toolcharger | `toolcharger` |

### Chauffage et clim

| Appareil | Clé `appliance:` |
|---|---|
| ac | `ac` |
| heatpump | `heatpump` |
| boiler | `boiler` |
| waterheater | `waterheater` |
| radiator | `radiator` |
| towelrail | `towelrail` |
| pelletstove | `pelletstove` |
| thermostat | `thermostat` |
| vmc | `vmc` |
| fan | `fan` |
| spa | `spa` |

### Lumière

| Appareil | Clé `appliance:` |
|---|---|
| bulb | `bulb` |
| colorbulb | `colorbulb` |

### Ouvrants

| Appareil | Clé `appliance:` |
|---|---|
| shutter | `shutter` |
| garagedoor | `garagedoor` |
| gate | `gate` |
| smartlock | `smartlock` |

### Multimédia et gaming

| Appareil | Clé `appliance:` |
|---|---|
| tv | `tv` |
| console | `console` |
| djcontroller | `djcontroller` |
| pc | `pc` |
| homelab | `homelab` |
| speaker | `speaker` |
| projector | `projector` |
| printer | `printer` |

### Sécurité

| Appareil | Clé `appliance:` |
|---|---|
| camera | `camera` |
| doorbell | `doorbell` |
| smokedetector | `smokedetector` |

### Extérieur et jardin

| Appareil | Clé `appliance:` |
|---|---|
| mower | `mower` |
| poolpump | `poolpump` |
| pressurewasher | `pressurewasher` |
| watering | `watering` |
| aquarium | `aquarium` |

### Capteurs et divers

| Appareil | Clé `appliance:` |
|---|---|
| tempsensor | `tempsensor` |
| weatherstation | `weatherstation` |
| generic | `generic` |

