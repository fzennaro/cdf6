# La Chaux-de-Fonds en 3D

Promenade en français dans la ville et visite de MUZOO. Le relief et les volumes proviennent des données topographiques suisses. La visite utilise sept photographies locales, vingt modèles animaliers texturés et des éléments 3D dessinés pour ce projet.

**[Télécharger la visite hors ligne](https://raw.githubusercontent.com/fzennaro/cdf6/main/La-Chaux-de-Fonds-3D.html)** · Enregistrer le fichier HTML sur l’ordinateur, puis l’ouvrir dans Chrome ou Edge avec WebGL 2 activé. Les liens vers les fiches de MUZOO et Street View nécessitent Internet.

![Vue du centre de La Chaux-de-Fonds](docs/ville.jpg)

[Voir la tour Espacité depuis l’avenue Léopold-Robert](docs/espacite.jpg)

## Explorer

- **Survol** et **À pied** se sélectionnent en haut de l’écran ou avec la barre d’espace. Les flèches permettent d’avancer et de tourner. ZQSD et WASD permettent aussi les déplacements latéraux. Maj accélère.
- Faire glisser la souris pour regarder autour de soi. Les deux axes sont inversés par défaut par rapport à la première version. Le bouton **?** permet de changer le sens. La molette règle l’altitude, la distance parcourue ou le zoom dans le parc.
- **Lieux** propose notamment la Tour Espacité, la Grande Fontaine et la gare. **Entrée** ouvre la recherche, **M** le plan. Cliquer sur le plan pour se déplacer.
- **MUZOO** ouvre la visite. **Parc** affiche les 23 étapes extérieures et donne accès aux quatre terrariums et au musée. **Depuis l’allée** quitte le gros plan. En gros plan, la caméra suit l’animal. Faire glisser la vue pour reprendre la main et cliquer sur le nom pour se recentrer.

Les loutres d’Europe et les loutres cendrées nagent aux étapes 18 et 19. Leurs sillages suivent la nage et leurs corps passent sous la surface pendant les plongées.

**Vivarium** ouvre une galerie 3D avec quatre terrariums. Se déplacer avec les flèches, ZQSD ou WASD et regarder autour de soi avec la souris. **Gros plan** ou **Espace** permet de passer de l’allée au détail de l’animal. En gros plan, la caméra suit automatiquement l’animal. Glisser la souris ou utiliser les flèches pour tourner autour de lui. La molette ajuste le zoom. **Retour au parc** ou **Échap** ferme la galerie. La recherche accepte également le nom des espèces.

![Les bassins des loutres](docs/bassins.jpg)

Les quatre animaux se déplacent pendant la visite. Le caméléon suit les branches et choisit un chemin à la fourche. Le python se love, se déroule et rampe sur la mousse. Le gecko grimpe sur la paroi et le phyllobate se déplace par bonds. Les parcours du caméléon et du python sont guidés par la géométrie de leur terrarium. Les allures et pauses varient et les deux autres animaux choisissent leurs destinations dans une zone délimitée.

![Caméléon dans le vivarium](docs/vivarium.jpg)

**Musée** ouvre l’exposition **Plan B**. Contourner l’éléphant, rejoindre la scène et emprunter le passage à droite. L’escalier mène aux vitrines et au balcon. Les flèches de la fiche parcourent les quatre espaces. **Espace** active le bouton de la salle, par exemple pour changer l’éclairage de la scène. On peut aussi rechercher **Musée de MUZOO** ou **Plan B**.

![Le grand bain dans le musée](docs/musee.jpg)

## Trains

Choisir **Gare de La Chaux-de-Fonds** dans **Lieux**. Avancer entre les montres, traverser le hall, continuer dans le passage souterrain et tourner à gauche au fond. L’escalier mène au quai des voies 1 et 2. Les raccourcis **Gare · Hall et passage** et **Gare · Quais et trains** y donnent directement accès. Les deux autres quais sont visibles. Les voies 1 et 2 desservent Le Locle et Neuchâtel dans la simulation. Les deux autres rames effectuent des manœuvres courtes près de la gare.

Sur le quai, choisir **Monter**. Si la rame est déjà partie, **Faire venir** la replace à quai. Les trains repartent automatiquement et **Partir** écourte l’attente. Les flèches ou ZQSD permettent de marcher dans l’allée. **Vue fenêtre**, **Vue extérieure** et **Voir l’allée** changent de point de vue. En vue extérieure, glisser la souris pour tourner autour de la rame.

- **Le Locle** · environ 7,6 km par Les Forges et Le Crêt-du-Locle.
- **Neuchâtel** · environ 29,3 km par Les Hauts-Geneveys, Les Geneveys-sur-Coffrane, Chambrelien, Corcelles-Peseux et Les Deurres. À Chambrelien la rame repart en sens inverse.

Le bouton **Temps ×1** fait défiler les vitesses ×1, ×10 et ×40. La vitesse revient à ×1 à chaque gare. **Arrêt suivant** saute jusqu'au prochain quai. **Descendre** permet de visiter les abords et de remonter. Au terminus, rester dans la voiture pour le retour. **Échap** ramène au quai de départ de La Chaux-de-Fonds. Le plan régional montre les deux lignes.

### Conduire depuis la cabine

À quai, choisir **Monter** puis **Conduire**. Les départs deviennent manuels. Sélectionner le sens de marche, fermer les portes puis attendre leur verrouillage avant de mettre la traction. L’indicateur de vitesse distingue la limite du tronçon et la cible calculée selon les ralentissements et les arrêts à venir.

| Commande | Action |
| --- | --- |
| M | Sélectionner la marche avant ou le neutre, à l’arrêt |
| P | Fermer ou ouvrir les portes en gare |
| ↑ ou Z/W, ↓ ou S | Déplacer le manipulateur combiné entre sept crans de frein et cinq de traction |
| N | Ramener le manipulateur à zéro |
| A | Acquitter un avertissement, ou réarmer après immobilisation |
| Espace | Freinage d’urgence |
| F | Allumer ou éteindre les projecteurs |
| T | Changer le rythme de la simulation entre ×1, ×3 et ×8 |
| R | Activer ou désactiver la régulation et l’aide au freinage |

Le manipulateur peut aussi être déplacé avec le curseur. Les avertissements demandent un acquittement dans les dix secondes. Un canton temporairement occupé impose un arrêt en pleine voie sur chaque ligne. Le feu s’ouvre après six secondes d’immobilisation à proximité. Reprendre la traction pour repartir. À Chambrelien et aux terminus, la vue passe dans l’autre cabine. Reprendre la marche avant avec **M**. Les portes s’ouvrent automatiquement aux arrêts. **Descendre** quitte le train à quai. **Échap** termine la session.

Cette simulation est destinée au jeu. Le pupitre et la surveillance du freinage sont simplifiés. La mention **OSM** désigne les vitesses cartographiées et **EST.** les valeurs de substitution. Les limites sont adaptées aux raccordements de gare. Les signaux lumineux s’inspirent du système L suisse. Leur emplacement est cartographié ou simulé selon la disponibilité des données. Les aspects, les cantons et les délais sont simulés. Aucune donnée d’exploitation en temps réel ou table de parcours officielle n’est fournie.

![Conduite en cabine](docs/cabine.jpg)

![Sur la ligne du Locle](docs/ligne.jpg)

![À bord de la rame](docs/voiture.jpg)

![Quai des voies 1 et 2](docs/quai.jpg)

**Aéroport des Éplatures** donne accès au tour de piste d’un monomoteur et d’un jet. **Suivre** conserve le moment actuel. **Décollage** et **Atterrissage** déplacent la simulation au début de la manœuvre choisie. Faire glisser la souris pour tourner autour de l’appareil, utiliser la molette pour régler la distance et **Échap** pour revenir sur le tarmac.

**Piloter** installe le visiteur aux commandes sur la piste. Maintenir **Z** ou **W** pour augmenter les gaz, puis **↑** pour lever le nez. **↓** permet de descendre. **←** et **→** permettent de tourner. Relâcher les commandes pour revenir progressivement à plat. **S** réduit les gaz, **B** freine et **V** alterne entre cockpit et vue extérieure. Les boutons à l’écran fonctionnent également au toucher. Le tableau de bord indique les gaz, la vitesse, la hauteur au-dessus du sol et le cap. Le repère Les Éplatures donne la direction du milieu de piste. Pour changer d'appareil ou recommencer, utiliser **Jet**, **Monomoteur** ou **Revenir en piste**.

Les tracés suivent les données ferroviaires OpenStreetMap, avec des adaptations aux quais et aux aiguillages. Le profil est calculé à partir du terrain et interpolé dans les tunnels. Les quais, les horaires, les véhicules et la physique de vol sont simulés. Les environs des lignes utilisent un relief et des orthophotos moins détaillés que le centre-ville. Les bâtiments régionaux sont des volumes simplifiés, de hauteur estimée lorsque celle-ci manque. Les tunnels, les abords des voies et les collisions peuvent être imprécis. Le vol est limité à la carte et le modèle accepte les atterrissages sur la piste des Éplatures.

Le monomoteur possède un tableau à cadrans et le jet un affichage électronique. Les deux présentent une carte orientée suivant le cap, un horizon mobile et des commandes animées. Les instruments aéronautiques indiquent la vitesse en nœuds et l’altitude en pieds. Les valeurs métriques sont rappelées sous le tableau sur grand écran.

![Au décollage des Éplatures](docs/cockpit.jpg)

![Avions des Éplatures](docs/avions.jpg)

![Visite du parc](docs/muzoo.jpg)

## Développement

Avec Node.js 22 ou version plus récente, depuis la racine du dépôt, exécuter les commandes suivantes.

```sh
npm ci
npm test
npm run build
```

Le fichier autonome est produit dans `dist/La-Chaux-de-Fonds-3D.html`. La version distribuée à la racine est une copie de ce fichier. Les données nécessaires sont incluses dans `data/`. Il n’y a ni serveur ni clé d’API à configurer.

| Fichier | Rôle |
| --- | --- |
| `src/app.js` | Scène Three.js, terrain, bâtiments, navigation et recherche |
| `src/landmarks.js` | Détails de la tour, de la gare et de la fontaine |
| `src/transport.js` | Hall, passage, quais, voies et avions |
| `src/traffic.js` | Horaires, courbes des voies, phases du tour de piste |
| `src/cab.js`, `src/driver.js` et `src/railData.js` | Pupitre, dynamique, signalisation et profils de vitesse |
| `src/instruments.js` | Instruments du train et des deux avions |
| `src/pools.js`, `src/vivarium.js` et `src/terrarium.js` | Bassins, galerie et espèces du vivarium |
| `src/line.js` et `src/regional.js` | Tracés, horaires, gares, voies et paysages |
| `src/flying.js` et `src/pilot.js` | Commandes et physique de vol |
| `src/bodywork.js` | Profils de cabines, fuselages et ailes |
| `src/vehicles.js` | Rames, portes, animations, caméras et commandes |
| `src/terrariumMotion.js` et `src/indoorAnimals.js` | Trajectoires, appuis, animation des maillages et suivi des quatre animaux |
| `src/museum.js` | Exposition, escalier et circulation entre les deux niveaux |
| `src/collection.js` | Chargement des modèles 3D, textures, animation et crédits |
| `src/zoo.js` | Parc, clôtures, plan et étapes |
| `src/wildlife.js` | Maillages, profils anatomiques et pelages |
| `src/roam.js` | Déplacements autonomes et tests des trajectoires |
| `src/animation.js` | Articulations, appuis, nage, vols et caméra de suivi |

Pour contrôler les 50 individus en situation, exécuter `node build.mjs --test-page`, ouvrir `dist/test.html` et exécuter `verifyHabitat()` dans la console du navigateur une fois la ville affichée. La simulation reproduit 120 secondes de déplacement avec une graine fixe. Elle contrôle les volumes de sécurité circulaires, les contours des enclos et les obstacles modélisés. La fonction de diagnostic est absente de la visite distribuée.

## Sources et limites

- **Office fédéral de topographie swisstopo**. swissBUILDINGS3D 3.0, swissALTI3D, SWISSIMAGE, swissBOUNDARIES3D et Répertoire officiel des adresses de bâtiments. [Catalogue des géodonnées](https://data.geo.admin.ch/) et [conditions de réutilisation](https://www.swisstopo.admin.ch/en/terms-of-use-free-geodata-and-geoservices). Les bâtiments du secteur proviennent des dalles 2023. Les dates des autres couches varient.
- **© contributeurs OpenStreetMap**. Les données adaptées des voies, points d’intérêt, arbres et clôtures sont disponibles dans `data/map.gz`, `data/routes.gz` et `data/zooData.json` sous [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [Attribution et informations](https://www.openstreetmap.org/copyright). Les coordonnées locales sont en mètres, avec X = Est LV95 − 2 553 000 et Z = 1 217 000 − Nord LV95.
- [Plan de MUZOO de 2023](https://muzoo.ch/wp-content/uploads/2023/09/MUZOO_Plan_zoo2023.pdf) et [répertoire des espèces](https://muzoo.ch/animals/). Vingt modèles texturés sont adaptés de Sketchfab via Objaverse. Les deux espèces de loutres partagent un maillage. Les autres animaux et certains jeunes utilisent les modèles procéduraux du projet. Les positions, les effectifs et certains aménagements sont illustratifs. La visite couvre une sélection d’espèces du parc et du [vivarium](https://muzoo.ch/decouvrir/musee/vivarium/). Les quatre espèces de la galerie figurent au répertoire de MUZOO. Leur modélisation et la disposition des terrariums sont illustratives. Les quatre espaces du musée s’inspirent du [dossier de MUZOO](https://muzoo.ch/wp-content/uploads/2022/12/Inauguration_MUZOO.pdf#page=6). Le plan, les dimensions, la sélection de spécimens et la mise en scène sont interprétés.
- Les détails de la ville ont été dessinés en s’appuyant sur des références visuelles de [la tour et de l’avenue](https://www.hochparterre.ch/nachrichten/presseschau/la-chaux-de-fonds-boomt-und-schrumpft-trotzdem), [la gare](https://commons.wikimedia.org/wiki/File:Gare_CFF_de_la_Chaux-de-Fonds.jpg), [la place de la gare](https://www.blick.ch/fr/suisse/romande/la-chaux-de-fonds-depart-a-la-direction-de-capitale-culturelle-id21260200.html) et [la Grande Fontaine](https://www.myswitzerland.com/en/experiences/explore-the-city-on-foot/). Voir aussi le [guide de la Ville](https://www.chaux-de-fonds.ch/tourisme/Documents/chx_a_pieds.pdf). Les photographies utilisées en texture, les modèles réutilisés et les conditions de redistribution sont détaillés dans les [crédits](CREDITS.md) et dans le menu **?** de la visite.
- Three.js est intégré sous licence MIT, reproduite dans le fichier HTML.

La maquette est destinée à l’exploration. Elle ne garantit ni l’exhaustivité des lieux ni l’état actuel des rues. Les passages accessibles sur le terrain peuvent différer.
