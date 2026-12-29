# Mes Appareils — Carte Lovelace Personnalisée

Carte Lovelace animée en SVG pour suivre la consommation, la température et l'état de tes appareils électroménagers, multimédia et domotiques dans Home Assistant.

![Aperçu](https://raw.githubusercontent.com/Yod-g/mes-appareils-/main/preview.png)

## 🛠️ Installation via HACS

1. Ouvre **HACS** > **Interface** > 3 points en haut à droite > **Dépôts personnalisés**.
2. Ajoute l'URL : `https://github.com/Yod-g/mes-appareils-` avec le type **Plugin**.
3. Clique sur **Télécharger**.
4. Recharge ton navigateur.

## 📝 Configuration Dashboard

```yaml
type: custom:mes-appareils-card
appliance: washer
name: Lave-linge Buanderie
entity: sensor.prise_lave_linge_power
power: sensor.prise_lave_linge_power
energy: sensor.prise_lave_linge_energy
threshold: 10

## Appareils disponibles

Lave-linge, sèche-linge, lave-vaisselle, frigo, congélateur, ballon d'eau chaude,
four, micro-ondes, plaque de cuisson, machine à café, hotte, radiateur,
sèche-serviettes, climatiseur, VMC, ventilateur, pompe de piscine, téléviseur,
homelab, PC, Linky, Linky Tempo, batterie solaire, borne de recharge VE,
aspirateur robot, tondeuse robot, chargeur d'outils, imprimante 3D,
porte de garage, portail, console de jeux, contrôleur DJ,
voiture électrique et air fryer.

Chaque carte s'anime quand l'appareil est en marche et peut afficher
puissance, énergie, coût, température, progression et état de porte
selon les capteurs configurés dans l'éditeur visuel.
