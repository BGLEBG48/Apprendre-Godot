"use strict";

// Épreuves de la fin du parcours 2D : ennemis, monde, objets, finitions et publication.
ajouterEpreuves(String.raw`
#### bord-du-vide
var place = c.global_position + Vector2(50000, 0)
bloc(place + Vector2(0, 90), Vector2(400, 40))
c.global_position = place
c.velocity = Vector2.ZERO
rapide(2)
await sec(1)
if not oui(c.is_on_floor(), "L'ennemi se pose sur le sol"): return
var y = c.global_position.y
var trajet = await suivi(c, "global_position:x", 9)
oui(trajet.max() - trajet.min() > 40, "Il avance")
oui(absf(c.global_position.y - y) < 20, "Il reste sur sa plateforme", "Quand le rayon Vide ne touche rien, change direction. Le rayon doit être plus long que la moitié du corps.")
if absf(c.global_position.y - y) >= 20: return
for cote in [-120, 120]: bloc(place + Vector2(cote, 0), Vector2(20, 200))
trajet = await suivi(c, "global_position:x", 5)
var sens = {}
for i in range(1, trajet.size()):
	if absf(trajet[i] - trajet[i - 1]) > 0.3: sens[signf(trajet[i] - trajet[i - 1])] = true
oui(sens.size() == 2, "Il fait aussi demi-tour contre un mur", "Vérifie is_on_wall().")

#### poursuite
var base = c.global_position
await sec(0.5)
var joueur = bloc(base + Vector2(150, 0), null, "joueur")
await sec(2)
oui(c.global_position.x > base.x + 30, "L'ennemi avance vers le joueur qui entre dans la zone", "Vérifie le groupe « joueur » dans body_entered, et retiens la cible.")
var ecart = c.global_position.distance_to(joueur.global_position)
oui(ecart > 30 and ecart < 90, "Il s'arrête près de lui", "Il est à %d pixels." % ecart)
joueur.global_position += Vector2(9000, 0)
await sec(3)
oui(c.global_position.distance_to(base) < 20, "Il retourne à sa place quand le joueur sort", "Vide la cible dans body_exited, puis dirige-toi vers la position de départ.")

#### ligne-de-vue
noms: voit(1)
c.global_position = Vector2(50000, -3000)
var cible = bloc(c.global_position + Vector2(200, 0), null, "joueur")
await w(3)
if not oui(c.voit(cible) == true, "Le garde voit une cible devant lui", "Dirige le rayon avec to_local(cible.global_position), puis appelle force_raycast_update()."): return
oui(t("Sprite2D", c).modulate != Color.WHITE, "Il change de couleur quand il voit le joueur")
cible.global_position = c.global_position + Vector2(-200, 0)
await w(3)
oui(c.voit(cible) == false, "Il ne voit pas derrière lui", "Compare la direction de la cible et le regard avec dot().")
cible.global_position = c.global_position + Vector2(3000, 0)
await w(3)
oui(c.voit(cible) == false, "Il ne voit pas trop loin")
cible.global_position = c.global_position + Vector2(200, 0)
bloc(c.global_position + Vector2(100, 0), Vector2(20, 200))
await w(3)
oui(c.voit(cible) == false, "Un mur cache la cible", "Le premier objet touché par le rayon doit être la cible : get_collider() == cible")

#### machine-etats
noms: etat, changer_etat(1)
var etats = c.get_script().get_script_constant_map().get("Etat", {})
if not oui(etats.has("PATROUILLE") and etats.has("POURSUITE") and etats.has("RECHERCHE"), "L'enum Etat contient PATROUILLE, POURSUITE et RECHERCHE"): return
oui(c.etat == etats.PATROUILLE, "Le garde commence en patrouille")
var joueur = bloc(c.global_position + Vector2(120, 0), null, "joueur")
await w(10)
oui(c.etat == etats.POURSUITE, "Il passe en poursuite quand le joueur est proche")
var ecart = c.global_position.distance_to(joueur.global_position)
await sec(0.5)
oui(c.global_position.distance_to(joueur.global_position) < ecart - 5, "En poursuite, il se rapproche")
joueur.global_position += Vector2(5000, 0)
await w(10)
oui(c.etat == etats.RECHERCHE, "Il passe en recherche quand le joueur s'échappe")
await sec(2.6)
oui(c.etat == etats.PATROUILLE, "Après deux secondes, il reprend la patrouille")

#### navigation
var region = t("NavigationRegion2D")
oui(region and region.navigation_polygon and region.navigation_polygon.get_polygon_count() > 0, "Ton niveau a une NavigationRegion2D avec une zone de marche", "Dessine ses contours, puis clique sur Bake NavigationPolygon.")
var place = Vector2(50000, 0)
var zone = NavigationRegion2D.new()
var poly = NavigationPolygon.new()
poly.vertices = PackedVector2Array([Vector2(0, 0), Vector2(100, 0), Vector2(100, 300), Vector2(0, 300), Vector2(0, 400), Vector2(100, 400), Vector2(400, 300), Vector2(400, 400), Vector2(500, 300), Vector2(500, 400), Vector2(400, 0), Vector2(500, 0)])
for p in [[0, 1, 2, 3], [3, 2, 5, 4], [2, 6, 7, 5], [6, 8, 9, 7], [10, 11, 8, 6]]: poly.add_polygon(PackedInt32Array(p))
zone.navigation_polygon = poly
zone.position = place
s.add_child(zone)
bloc(place + Vector2(250, 120), Vector2(200, 240))
c.global_position = place + Vector2(50, 40)
await chemin_pret(c.get_world_2d().navigation_map, place + Vector2(50, 40), place + Vector2(450, 40))
var joueur = bloc(place + Vector2(450, 40), null, "joueur")
rapide(2)
await sec(1.5)
oui(c.global_position.y > place.y + 90, "L'ennemi contourne le mur au lieu de foncer dedans", "Avance vers get_next_path_position(), et non vers le joueur.")
await sec(9)
oui(c.global_position.distance_to(joueur.global_position) < 110, "Il arrive jusqu'au joueur", "Mets target_position à jour toutes les 0,3 seconde.")

#### tir-anticipe
noms: vitesse_projectile, precision, point_a_viser(2)
c.vitesse_projectile = 400.0
c.precision = 1.0
var cible = c.global_position + Vector2(400, 0)
var point = c.point_a_viser(cible, Vector2(0, 100))
oui(proche(point, cible + Vector2(0, 100), 2), "Le tir vise la position future de la cible", "La cible est à une seconde de vol et descend de 100 pixels par seconde. J'attends %s, et tu renvoies %s." % [cible + Vector2(0, 100), point])
oui(proche(c.point_a_viser(cible, Vector2.ZERO), cible, 1), "Une cible immobile est visée directement")
c.precision = 0.0
oui(proche(c.point_a_viser(cible, Vector2(0, 100)), cible, 2), "precision = 0 vise la position actuelle", "Utilise position_cible.lerp(prevue, precision).")
oui(relie(t("Timer"), "timeout"), "Le Timer déclenche les tirs")

#### essaim
await w(5)
var abeilles = get_tree().get_nodes_in_group("essaim")
if not oui(abeilles.size() >= 30, "Trente abeilles sont dans le groupe « essaim »", "J'en compte %s." % abeilles.size()): return
await souris(Vector2(900, 500))
var but = c.get_global_mouse_position()
var moyenne = func():
	var somme = 0.0
	for a in abeilles: somme += a.global_position.distance_to(but)
	return somme / abeilles.size()
var debut = moyenne.call()
await sec(5)
oui(moyenne.call() < debut * 0.6, "L'essaim vole vers la souris")
var places = {}
for a in abeilles: places[a.global_position.snappedf(4)] = true
oui(places.size() > 20, "Les abeilles gardent leurs distances", "Ajoute une force d'écartement, plus forte quand un voisin est très proche.")

#### boss
noms: vie
oui(c.vie == 30, "Le boss commence avec 30 points de vie")
rapide(3)
var image_boss = t("Sprite2D", c)
var couleurs = await suivi(image_boss, "modulate", 4)
oui(change(couleurs), "Il change de couleur avant d'attaquer")
var calme = sortie()
oui(calme.length() > 0, "Ses attaques s'annoncent dans la Sortie")
efface()
c.vie = 3
await sec(9)
oui(sortie().length() > 0, "Il continue le combat dans la dernière phase")
c.vie = 0
await sec(6)
efface()
couleurs = await suivi(image_boss, "modulate", 4)
oui(sortie() == "" and not change(couleurs), "Il s'arrête d'attaquer une fois vaincu", "Écris la boucle avec while vie > 0, et vérifie aussi la vie entre deux attaques.")

#### projet-donjon
noms: boss.gd: signal vaincu
var joueur = n("Joueur")
var boss = n("Boss")
await arene(joueur, Vector2(80000, 0))
var ici = joueur.global_position
var vie = n("Sante", joueur).vie
var garde = scene("garde.tscn")
garde.position = ici + Vector2(260, 0)
c.add_child(garde)
await sec(1.5)
oui(garde.global_position.distance_to(ici) < 200, "Le garde poursuit le héros qu'il voit")
garde.queue_free()
var archer = scene("archer.tscn")
archer.position = ici + Vector2(-300, 0)
c.add_child(archer)
await attend(func(): return nes_de("projectile.gd").size() > 0, 4)
var tirs = nes_de("projectile.gd")
if oui(tirs.size() > 0, "L'archer tire sur le héros"):
	oui(tirs[0].camp == "ennemi", "Son projectile est dans le camp « ennemi »")
	oui(tirs[0].direction.x > 0.7, "Il part vers le héros")
archer.queue_free()
boss.global_position = ici + Vector2(300, 0)
n("Sante", joueur).vie = n("Sante", joueur).maximum
await sec(1)
oui(n("Message").visible, "Le boss se réveille quand le héros approche, et c'est annoncé")
var avant = n("Message").text
var recus = []
boss.vaincu.connect(func(): recus.append(1))
n("Sante", boss).blesser(9999)
await sec(0.3)
oui(recus.size() == 1, "Le signal vaincu est émis à la mort du boss")
oui(n("Message").text != avant, "La victoire est annoncée à l'écran")

#### tuiles
var cartes = tous("TileMapLayer")
if not oui(cartes.size() >= 2, "Il y a deux TileMapLayer : le niveau et le décor", "J'en trouve %s." % cartes.size()): return
if not oui(cartes.all(func(x): return x.tile_set != null), "Chacun a un TileSet"): return
oui(cartes.any(func(x): return x.get_used_cells().size() >= 15), "Le niveau est peint", "Peins au moins une quinzaine de tuiles, puis enregistre.")
var solides = cartes.filter(func(x): return x.collision_enabled and x.tile_set.get_physics_layers_count() > 0)
oui(solides.size() > 0, "Le TileSet du niveau a une couche physique", "Inspecteur du TileSet : Physics Layers > Ajouter un élément.")
oui(solides.size() < cartes.size(), "Le décor n'a pas de collision", "Décoche Collision > Enabled sur la couche de décor.")
oui(cartes.any(func(x): return x.tile_set.get_terrain_sets_count() > 0), "Le TileSet a un terrain", "Inspecteur du TileSet : Terrain Sets > Ajouter un élément.")
if solides:
	var source = solides[0].tile_set.get_source(solides[0].tile_set.get_source_id(0)) if solides[0].tile_set.get_source_count() > 0 else null
	var pleines = 0
	if source is TileSetAtlasSource:
		for i in source.get_tiles_count(): pleines += source.get_tile_data(source.get_tile_id(i), 0).get_collision_polygons_count(0)
	oui(pleines > 0, "Au moins une tuile a une forme de collision", "Dans l'éditeur de TileSet, onglet Peindre, choisis la couche physique et dessine sur les tuiles pleines.")

#### tuiles-code
noms: reserve, creuser(1), poser(1)
var carte = n("Tuiles")
oui(carte.get_used_cells().size() == 400, "Le sol fait 40 cases sur 10", "Je compte %s cases remplies." % carte.get_used_cells().size())
var case = carte.get_used_cells()[0] if carte.get_used_cells() else Vector2i(0, 10)
c.reserve = 0
c.creuser(case)
oui(carte.get_cell_source_id(case) == -1 and c.reserve == 1, "creuser() retire la tuile et l'ajoute à la réserve")
c.creuser(case)
oui(c.reserve == 1, "Creuser une case vide ne donne rien")
c.poser(case)
oui(carte.get_cell_source_id(case) != -1 and c.reserve == 0, "poser() remet une tuile et vide la réserve")
c.poser(case + Vector2i(0, -5))
oui(carte.get_cell_source_id(case + Vector2i(0, -5)) == -1, "Impossible de poser avec une réserve vide")
if not action("creuser") or not oui(carte.tile_set, "Tuiles a un TileSet", "Donne-lui un TileSet dans l'inspecteur, avec une image de tuiles."): return
var ecran = c.get_viewport_rect().size
await souris(ecran / 2)
var centre = carte.local_to_map(carte.get_local_mouse_position())
carte.set_cell(centre, 0, Vector2i.ZERO)
await act("creuser")
oui(carte.get_cell_source_id(centre) == -1, "La touche creuser agit sous la souris")
await souris(Vector2(2, 2))
var coin = carte.local_to_map(carte.get_local_mouse_position())
if Vector2(coin - centre).length() > 6:
	carte.set_cell(coin, 0, Vector2i.ZERO)
	await act("creuser")
	oui(carte.get_cell_source_id(coin) != -1, "On ne peut pas creuser trop loin du centre")

#### portes
noms: voyage.gd: entree | porte.gd: destination, entree
note: la boucle entre tes trois salles, à parcourir toi-même.
var voyage = global("Voyage")
if voyage == null: return
var entrees = n("Entrees").get_children()
oui(n("Depart").global_position != n("Est").global_position, "Les marqueurs Depart et Est sont à deux endroits différents", "Déplace-les dans la scène, puis enregistre.")
oui(n("Joueur").global_position.distance_to(n("Depart").global_position) < 60, "Le joueur commence sur Depart")
var porte = n("Porte")
porte.destination = s.scene_file_path
porte.entree = "Est"
var ancienne = s.get_instance_id()
n("Joueur").global_position = porte.global_position
await w(6)
await deux()
var nouvelle = get_tree().current_scene
if oui(nouvelle and nouvelle.get_instance_id() != ancienne, "Entrer dans la porte change de scène", "Vérifie que le joueur est dans le groupe « joueur »."):
	oui(voyage.entree == "Est", "Voyage retient le nom de l'entrée")
	oui(n("Joueur").global_position.distance_to(n("Est").global_position) < 60, "Le joueur arrive sur le bon marqueur")

#### points-controle
noms: controle.gd: actif
var controle = global("Controle")
if controle == null: return
oui(controle.actif == false, "Au départ, aucun feu n'est enregistré")
var feu = n("Feu")
var eteint = n("Image", feu).modulate
var place = feu.global_position
n("Joueur").global_position = place
await w(6)
oui(controle.actif == true, "Toucher le feu enregistre le point de contrôle")
var allume = n("Image", feu).modulate
oui(allume != eteint, "Le feu change de couleur")
await act("ui_accept")
await deux()
if not oui(n("Feu") and n("Feu") != feu, "Espace recharge la scène"): return
oui(n("Joueur").global_position.distance_to(place) < 60, "Le joueur réapparaît près du feu")
oui(n("Image", n("Feu")).modulate == allume, "Le feu reste allumé après le rechargement")

#### parallaxe
var plans = tous("Parallax2D")
if not oui(plans.size() >= 3, "Il y a trois Parallax2D", "J'en trouve %s." % plans.size()): return
oui(plans.all(func(p): return t("Sprite2D", p) and t("Sprite2D", p).texture), "Chacun contient un Sprite2D avec une image")
var vitesses = plans.map(func(p): return snappedf(p.scroll_scale.x, 0.1))
oui([0.1, 0.4, 0.8].all(func(v): return vitesses.any(func(x): return proche(x, v))), "Scroll Scale vaut 0.1, 0.4 et 0.8", "Je lis %s." % ", ".join(vitesses.map(str)))
oui(plans.all(func(p): return p.repeat_size.x > 0), "Repeat Size répète chaque image", "Mets la largeur de l'image dans Repeat > Size.")
oui(plans.any(func(p): return p.autoscroll.x != 0), "Un plan défile tout seul", "Règle Autoscroll sur le plan des nuages.")

#### zones-camera
var camera = n("Camera2D")
var forme = n("CollisionShape2D", n("Zone"))
if not oui(forme.shape is RectangleShape2D, "La zone a un rectangle de collision"): return
var joueur = n("Joueur")
if not oui(joueur.is_in_group("joueur"), "Le joueur est dans le groupe « joueur »"): return
var bords = Rect2(forme.global_position - forme.shape.size / 2, forme.shape.size)
joueur.global_position = n("Zone").global_position + Vector2(0, -90000)
await w(5)
camera.limit_left = int(bords.position.x) - 1000
camera.limit_right = int(bords.end.x) + 1000
joueur.global_position = n("Zone").global_position
await sec(0.25)
var milieu = camera.limit_left
await sec(0.6)
oui(absf(camera.limit_left - bords.position.x) < 3 and absf(camera.limit_right - bords.end.x) < 3, "Les limites gauche et droite suivent la zone", "J'attends %d et %d, et je lis %d et %d." % [bords.position.x, bords.end.x, camera.limit_left, camera.limit_right])
oui(absf(camera.limit_top - bords.position.y) < 3 and absf(camera.limit_bottom - bords.end.y) < 3, "Les limites haute et basse aussi")
oui(milieu < bords.position.x - 5, "Le changement est animé")

#### secousse
noms: choc, secouer(1), secousses_actives
await sec(0.5)
c.secouer(0.6)
oui(c.choc > 0.5, "secouer(0.6) augmente choc")
var decalages = await suivi(c, "offset", 0.2)
oui(change(decalages), "La caméra tremble", "Donne une valeur au hasard à offset à chaque image.")
c.secouer(0.9)
c.secouer(0.9)
oui(c.choc <= 1.001, "choc ne dépasse pas 1", "Il vaut %s. Utilise minf(…, 1)." % c.choc)
await sec(2)
oui(c.choc <= 0.001 and c.offset.length() < 0.5, "Le tremblement s'éteint tout seul")
await act("ui_accept")
oui(c.choc > 0, "Espace déclenche une secousse")
await sec(2)
c.secousses_actives = false
c.secouer(1)
await deux()
oui(c.offset.length() < 0.5, "secousses_actives = false coupe les secousses")

#### donjon-aleatoire
noms: graine
var cases = n("Tuiles").get_used_cells()
if not oui(cases.size() > 60, "Les murs de la grotte sont posés", "Je compte %s tuiles." % cases.size()): return
var refaire = func(graine):
	var g = load(s.scene_file_path).instantiate()
	g.graine = graine
	s.add_child(g)
	var liste = n("Tuiles", g).get_used_cells()
	liste.sort()
	g.queue_free()
	return liste
var a = refaire.call(7)
var b = refaire.call(7)
var d = refaire.call(8)
oui(a == b, "La même graine redonne la même grotte", "Tire tous les nombres avec le même RandomNumberGenerator.")
oui(a != d, "Une autre graine donne une autre grotte")
oui(not lignes().is_empty(), "La case d'arrivée s'affiche")

#### projet-monde
noms: voyage.gd: entree | porte.gd: destination, entree, cle_requise | cle.gd: nom
var voyage = global("Voyage")
if voyage == null: return
var joueur = n("Joueur")
var garde = n("Garde")
if garde: garde.queue_free()
await w(5)
var porte = n("Porte")
var ancienne = s.get_instance_id()
porte.cle_requise = "clé de test"
porte.destination = s.scene_file_path
porte.entree = "Est"
joueur.global_position = porte.global_position
await w(6)
await sec(1)
if not oui(get_tree().current_scene.get_instance_id() == ancienne, "Une porte verrouillée ne s'ouvre pas sans sa clé"): return
oui(n("Message").visible, "Un message dit quelle clé il faut")
joueur.global_position = porte.global_position + Vector2(0, -3000)
await w(3)
var cle = n("Cle")
porte.cle_requise = cle.nom
joueur.velocity = Vector2.ZERO
joueur.global_position = cle.global_position
await w(6)
oui(not is_instance_valid(cle), "Le héros ramasse la clé")
joueur.velocity = Vector2.ZERO
var feu = n("Feu")
var place = feu.global_position
joueur.global_position = place
await w(6)
joueur.velocity = Vector2.ZERO
joueur.global_position = porte.global_position
await w(6)
await sec(1)
if not oui(get_tree().current_scene and get_tree().current_scene.get_instance_id() != ancienne, "Avec la clé, la porte s'ouvre"): return
joueur = n("Joueur")
oui(n("Cle") == null, "La clé ramassée ne revient pas")
ancienne = get_tree().current_scene.get_instance_id()
n("Sante", joueur).blesser(9999)
await sec(1)
oui(get_tree().current_scene.get_instance_id() != ancienne and n("Joueur").global_position.distance_to(place) < 400, "Vaincu, le héros revient au dernier feu")

#### inventaire
noms: classe Inventaire: places, taille_pile, contenu, ajouter(2), retirer(2), signal change
var sac = classe("Inventaire").new()
sac.places = 2
sac.taille_pile = 10
var recus = []
sac.change.connect(func(): recus.append(1))
oui(sac.ajouter("potion", 7) == 0 and sac.contenu.get("potion") == 7, "ajouter() range les objets et renvoie 0 quand tout entre")
oui(sac.ajouter("potion", 7) == 4 and sac.contenu.get("potion") == 10, "Une pile pleine refuse le surplus", "7 potions de plus dans une pile de 10 : il devait en rester 4 dehors.")
sac.ajouter("clé", 1)
oui(sac.ajouter("bois", 5) == 5 and not sac.contenu.has("bois"), "Sans place libre, un nouvel objet est refusé en entier")
var avant = recus.size()
oui(sac.retirer("potion", 50) == false and sac.contenu.get("potion") == 10, "retirer() renvoie false s'il manque des objets, sans rien changer")
oui(recus.size() == avant, "change n'est pas émis quand rien ne change")
oui(sac.retirer("clé", 1) == true and not sac.contenu.has("clé"), "Retirer le dernier objet libère sa place", "Efface l'objet du dictionnaire quand sa quantité tombe à 0.")
oui(recus.size() == avant + 1, "change est émis à chaque modification réussie")
oui(lignes().size() >= 3, "Ton scénario affiche ses résultats")

#### grille-inventaire
noms: afficher(1), signal objet_choisi
var grille = n("Grille")
c.afficher({"potion": 3, "clé": 1})
await deux()
oui(grille.columns == 4, "La grille a quatre colonnes")
var boutons = tous("Button", grille)
if not oui(boutons.size() == 12, "Elle contient toujours douze cases", "J'en compte %s." % boutons.size()): return
var libres = boutons.filter(func(b): return not b.disabled)
oui(libres.size() == 2, "Seules les cases vides sont désactivées")
if libres.is_empty(): return
oui(libres[0].text.contains("potion") and 3 in nb(libres[0].text), "Un bouton montre le nom et la quantité")
var recus = []
c.objet_choisi.connect(func(nom): recus.append(nom))
libres[0].pressed.emit()
oui(recus == ["potion"], "Cliquer émet objet_choisi avec le nom")
c.afficher({"bois": 1})
await deux()
oui(tous("Button", grille).size() == 12, "Afficher une deuxième fois ne garde pas les anciennes cases", "Vide d'abord la grille.")
var visible_avant = c.visible
await act("ui_accept")
var ferme = c.visible
await act("ui_accept")
oui(ferme != visible_avant and c.visible == visible_avant, "Espace ouvre et ferme la fenêtre")

#### effets-objets
noms: heros.gd: vie, vitesse, soupe_magique, utiliser(1) | classe Effet: appliquer(1) | classe EffetSoin: appliquer(1) | classe EffetVitesse: appliquer(1)
oui(classe("EffetSoin").get_base_script() == classe("Effet") and classe("EffetVitesse").get_base_script() == classe("Effet"), "EffetSoin et EffetVitesse étendent Effet")
oui(c.soupe_magique.size() == 2, "La soupe magique contient les deux effets")
rapide(4)
await sec(12)
c.vie = 1
var vitesse = c.vitesse
c.utiliser(c.soupe_magique)
oui(c.vie > 1, "La soupe soigne")
oui(c.vitesse > vitesse, "Elle accélère le héros")
oui(await attend(func(): return proche(c.vitesse, vitesse), 20), "L'effet de vitesse s'arrête tout seul", "Attends avec await, puis retire le bonus.")
c.vie = c.vie_max if "vie_max" in c else c.vie
var plein = c.vie
c.utiliser(c.soupe_magique)
if "vie_max" in c: oui(c.vie == plein, "Le soin ne dépasse pas la vie maximale")

#### boutique-interface
noms: argent
var boutons = func(mot): return tous("Button", c).filter(func(b): return b.text.to_lower().contains(mot) and not b.is_queued_for_deletion())
var achats = boutons.call("acheter")
if not oui(achats.size() >= 3, "Chaque article a son bouton Acheter", "Le texte de chaque bouton doit contenir « Acheter »."): return
oui(achats.any(func(b): return b.disabled), "Un article trop cher est désactivé")
var ouverts = achats.filter(func(b): return not b.disabled)
if not oui(ouverts.size() > 0, "Au moins un article peut être acheté"): return
var argent = c.argent
ouverts[0].pressed.emit()
await deux()
var prix = argent - c.argent
oui(prix > 0, "Acheter retire l'argent")
oui(int(c.argent) in nb(n("Argent").text), "L'argent affiché se met à jour")
var ventes = boutons.call("vendre")
if oui(ventes.size() > 0, "L'objet acheté peut être vendu", "Ajoute un bouton dont le texte contient « Vendre »."):
	argent = c.argent
	ventes[0].pressed.emit()
	await deux()
	oui(absf(c.argent - argent - prix / 2.0) <= 1, "La vente rapporte la moitié du prix", "Acheté %s, vendu %s." % [prix, c.argent - argent])
for i in 60:
	achats = boutons.call("acheter").filter(func(b): return not b.disabled)
	if achats.is_empty(): break
	achats[0].pressed.emit()
	await deux()
oui(c.argent >= 0 and achats.is_empty(), "On ne peut jamais dépenser plus que son argent", "Il reste %s." % c.argent)

#### dialogue
noms: lancer(1), signal termine
if not c.visible:
	c.lancer([{"nom": "Mira", "texte": "Bienvenue dans notre beau village !"}, {"nom": "Tom", "texte": "Le pont est cassé, tu peux nous aider ?"}])
	await deux()
var boite = n("Texte")
var fins = []
c.termine.connect(func(): fins.append(1))
oui(c.visible and boite.text != "", "lancer() montre la boîte et le texte", "Chaque réplique est un dictionnaire : {\"nom\": \"Mira\", \"texte\": \"...\"}")
boite.visible_ratio = 0.0
var parts = await suivi(boite, "visible_ratio", 0.15)
oui(change(parts) and parts[-1] < 1, "Le texte apparaît peu à peu", "Anime visible_ratio de 0 à 1 avec un Tween.")
var premier = boite.text
await act("ui_accept")
oui(proche(boite.visible_ratio, 1) and boite.text == premier, "Un appui pendant l'écriture montre tout le texte")
await act("ui_accept")
oui(boite.text != premier or not c.visible, "Un deuxième appui passe à la suite")
for i in 60:
	if not c.visible: break
	await act("ui_accept")
	await w(3)
oui(not c.visible and fins.size() == 1, "À la fin, la boîte se cache et termine est émis")

#### choix-dialogue
noms: montrer(1)
var zone = n("Reponses")
var passages = {}
for p in c.get_script().get_script_property_list():
	if c.get(p.name) is Dictionary and c.get(p.name).size() > passages.size(): passages = c.get(p.name)
oui(passages.size() >= 4, "Il y a au moins quatre passages", "J'en compte %s." % passages.size())
var boutons = func(): return tous("Button", zone).filter(func(b): return not b.is_queued_for_deletion())
if not oui(boutons.call().size() > 0, "Le premier passage montre ses réponses"): return
var debut = n("Texte").text
boutons.call()[0].pressed.emit()
await deux()
oui(n("Texte").text != debut, "Choisir une réponse mène à un autre passage")
var fin_trouvee = false
var filtre = false
for nom in passages:
	c.montrer(nom)
	await deux()
	var nombre = boutons.call().size()
	if nombre == 0: fin_trouvee = true
	for valeur in passages[nom].values():
		if valeur is Array and valeur.size() > nombre: filtre = true
oui(fin_trouvee, "Un passage sans réponse termine la conversation")
oui(filtre, "Une réponse reste cachée tant qu'il manque un objet", "Donne une condition à une réponse, et vérifie si le sac contient l'objet.")

#### quetes
noms: classe Quete: titre, type, cible, nombre, progres | classe Journal: quetes, signaler(2), signal quete_terminee
var journal = classe("Journal").new()
var rats = classe("Quete").new("Les rats", "vaincre", "rat", 2)
var herbe = classe("Quete").new("Cueillette", "ramasser", "herbe", 1)
journal.quetes.append(rats)
journal.quetes.append(herbe)
var finies = []
journal.quete_terminee.connect(func(q): finies.append(q))
journal.signaler("vaincre", "rat")
oui(rats.progres == 1 and herbe.progres == 0, "signaler() fait avancer seulement la bonne quête")
journal.signaler("vaincre", "dragon")
journal.signaler("ramasser", "rat")
oui(rats.progres == 1, "Un autre type ou une autre cible ne compte pas")
journal.signaler("vaincre", "rat")
oui(finies == [rats], "quete_terminee est émis avec la quête finie")
journal.signaler("vaincre", "rat")
oui(rats.progres == 2 and finies.size() == 1, "Une quête terminée n'avance plus")

#### fabrication
noms: sac, recettes, peut_fabriquer(1), fabriquer(1)
if not oui(c.recettes.size() >= 3, "Il y a trois recettes"): return
var objet = c.recettes.keys()[0]
var recette = c.recettes[objet]
c.sac = {}
oui(c.fabriquer(objet) == false and c.sac.values().all(func(v): return v == 0), "Sans ingrédients, fabriquer() renvoie false et le sac ne bouge pas")
c.sac = {}
for i in recette: c.sac[i] = recette[i]
oui(c.peut_fabriquer(objet) == true, "peut_fabriquer() reconnaît quand tout est là")
oui(c.fabriquer(objet) == true and c.sac.get(objet, 0) == 1, "fabriquer() ajoute l'objet au sac")
oui(recette.keys().all(func(i): return c.sac.get(i, 0) == 0), "Elle retire les ingrédients")
var utilise = false
for r in c.recettes.values():
	for i in r:
		if c.recettes.has(i): utilise = true
oui(utilise, "Une recette utilise le résultat d'une autre")

#### projet-village
noms: sac.gd: contenu
var sac = global("Sac")
if sac == null or global("Quetes") == null: return
var joueur = n("Joueur")
var herbe = n("Herbe")
var mira = n("Mira")
if not action("interagir") or not action("inventaire"): return
joueur.global_position = mira.global_position
joueur.velocity = Vector2.ZERO
await w(5)
await act("interagir")
await w(5)
var boite = n("Dialogue")
if not oui(boite.visible, "« interagir » près de Mira ouvre le dialogue"): return
oui(get_tree().paused, "Le dialogue met le jeu en pause")
for i in 40:
	if not boite.visible: break
	var choix = tous("Button", boite).filter(func(b): return b.is_visible_in_tree() and not b.is_queued_for_deletion())
	if choix: choix[0].pressed.emit()
	else: await act("ui_accept")
	await images(3)
oui(not boite.visible and not get_tree().paused, "À la fin, la boîte se ferme et le jeu reprend")
var taille = sac.contenu.size()
joueur.velocity = Vector2.ZERO
joueur.global_position = herbe.global_position
await w(6)
oui(not is_instance_valid(herbe) and sac.contenu.size() > taille, "L'objet au sol va dans le sac")
var fenetre = n("FenetreSac")
var avant = fenetre.visible
await act("inventaire")
oui(fenetre.visible != avant, "« inventaire » ouvre la fenêtre du sac")
oui(tous("Button", fenetre).any(func(b): return b.text != ""), "Elle montre l'objet ramassé")
joueur.velocity = Vector2.ZERO
joueur.global_position = mira.global_position
await w(5)
var texte_avant = n("Texte", boite).text
await act("interagir")
await w(3)
oui(boite.visible and n("Texte", boite).text != texte_avant, "Mira dit autre chose quand l'objet est trouvé")

#### menu-pause
var menu = n("MenuPause")
oui(not menu.visible and not get_tree().paused, "Le menu est caché au départ")
await act("ui_cancel")
if not oui(menu.visible and get_tree().paused, "Échap ouvre le menu et met le jeu en pause"): return
oui(n("Reprendre").has_focus(), "Le premier bouton a le focus", "Appelle grab_focus() à l'ouverture.")
await act("ui_cancel")
oui(not menu.visible and not get_tree().paused, "Échap le referme, même pendant la pause", "Règle process_mode sur Always.")
await act("ui_cancel")
n("Reprendre").pressed.emit()
await deux()
oui(not menu.visible and not get_tree().paused, "Reprendre ferme le menu et enlève la pause")
oui(relie(n("Quitter"), "pressed"), "Quitter est connecté")

#### volume
var bus = AudioServer.get_bus_index("Musique")
if not oui(bus > 0 and AudioServer.get_bus_index("Effets") > 0, "Les bus Musique et Effets existent", "Ouvre l'onglet Audio en bas de l'éditeur, puis « Ajouter un bus »."): return
var curseur = n("Musique")
oui(proche(curseur.max_value, 1) and proche(curseur.step, 0.05, 0.001), "Les curseurs vont de 0 à 1 par pas de 0.05")
curseur.value = 0.5
await deux()
oui(proche(AudioServer.get_bus_volume_db(bus), linear_to_db(0.5), 0.2), "Le curseur change le volume du bus", "Convertis la valeur avec linear_to_db().")
curseur.value = 0
await deux()
oui(AudioServer.is_bus_mute(bus), "À zéro, le bus est coupé")
curseur.value = 0.35
await deux()
oui(not AudioServer.is_bus_mute(bus), "Il se rallume ensuite")
var d = load(s.scene_file_path).instantiate()
s.add_child(d)
oui(proche(n("Musique", d).value, 0.35), "Le réglage est retrouvé au lancement suivant", "Enregistre-le dans un ConfigFile, et relis-le dans _ready().")

#### fondu
noms: fondu.gd: changer_de_scene(1)
var fondu = global("Fondu")
if fondu == null: return
oui(fondu is CanvasLayer and fondu.layer >= 10, "Fondu est un CanvasLayer avec une valeur layer élevée")
var voile = t("ColorRect", fondu)
if not oui(voile, "Il contient un ColorRect créé dans _ready()"): return
var opacite = func(): return voile.modulate.a * voile.color.a * voile.self_modulate.a if voile.is_visible_in_tree() else 0.0
oui(opacite.call() < 0.05, "Le voile est transparent au départ")
var ancienne = s.get_instance_id()
var chemin = s.scene_file_path
fondu.changer_de_scene(chemin)
await images(3)
oui(voile.mouse_filter == Control.MOUSE_FILTER_STOP, "Les clics sont bloqués pendant le fondu")
var maximum = 0.0
var opacite_au_changement = -1.0
for i in 240:
	maximum = maxf(maximum, opacite.call())
	if opacite_au_changement < 0 and (get_tree().current_scene == null or get_tree().current_scene.get_instance_id() != ancienne): opacite_au_changement = opacite.call()
	await images(1)
oui(maximum > 0.9, "L'écran devient noir")
oui(opacite_au_changement > 0.8, "La scène change quand l'écran est noir", "Attends la fin du premier Tween avec await avant change_scene_to_file().")
oui(opacite.call() < 0.05, "Puis l'image revient")
oui(voile.mouse_filter != Control.MOUSE_FILTER_STOP, "Les clics marchent de nouveau")

#### sauvegarde-json
noms: sauvegarder(1), charger(0)
vide_user()
var vide = c.charger()
oui(vide is Dictionary and vide.get("pieces") == 0, "Sans fichier, charger() renvoie les valeurs par défaut", "Renvoie au moins {\"pieces\": 0, \"position\": Vector2.ZERO, \"cles\": []}.")
c.sauvegarder({"pieces": 42, "position": Vector2(120, 80), "cles": ["rouillée"]})
var fichiers_user = DirAccess.get_files_at("user://")
if not oui(fichiers_user.size() > 0, "sauvegarder() écrit un fichier dans user://"): return
var chemin = "user://" + fichiers_user[0]
var contenu = JSON.parse_string(FileAccess.get_file_as_string(chemin))
oui(contenu is Dictionary and contenu.has("version"), "Le fichier est du JSON avec un numéro de version")
var lu = c.charger()
oui(lu.get("pieces") == 42, "Les pièces reviennent après la lecture")
oui(lu.get("position") is Vector2 and lu.position.is_equal_approx(Vector2(120, 80)), "La position redevient un Vector2", "JSON ne connaît pas Vector2 : range x et y dans un tableau.")
FileAccess.open(chemin, FileAccess.WRITE).store_string("{\"version\": 1, \"pieces\": 7}")
lu = c.charger()
oui(lu.get("pieces") == 7 and lu.has("position"), "Les valeurs absentes d'un vieux fichier sont complétées")
FileAccess.open(chemin, FileAccess.WRITE).store_string("ceci n'est pas du JSON")
lu = c.charger()
oui(lu is Dictionary and lu.get("pieces") == 0, "Un fichier abîmé ne fait pas planter le jeu")

#### particules
var boum = scene("explosion.tscn")
boum.position = Vector2(-5000, 0)
s.add_child(boum)
await deux()
oui(boum.one_shot and boum.explosiveness > 0.9, "L'explosion part d'un coup, une seule fois", "One Shot activé, Explosiveness à 1.")
oui(boum.initial_velocity_max > 0 and boum.gravity != Vector2.ZERO, "Les particules ont une vitesse et une gravité")
oui(boum.scale_amount_curve != null, "Une courbe fait diminuer leur taille", "Inspecteur : Scale > Scale Amount Curve > Nouvelle courbe.")
await sec(boum.lifetime + 1.5)
oui(not is_instance_valid(boum), "La scène se supprime à la fin", "finished.connect(queue_free)")
await souris(Vector2(400, 300))
touche("ui_accept", true)
await deux()
touche("ui_accept", false)
var nees = nes_de("explosion.tscn")
if oui(nees.size() > 0, "Un appui crée une explosion"):
	oui(nees[0].global_position.distance_to(nees[0].get_global_mouse_position()) < 5, "Elle apparaît sous la souris")

#### shader
if not oui(c.material is ShaderMaterial and c.material.shader, "La cible a un ShaderMaterial", "Crée-le dans _ready(), charge eclat.gdshader, puis donne-le à material."): return
oui(c.material.shader.get_shader_uniform_list().any(func(u): return u.name == "force"), "Le shader a un uniform nommé force")
oui(code("eclat.gdshader").contains("mix"), "Il mélange la couleur de l'image et le blanc", "COLOR.rgb = mix(COLOR.rgb, vec3(1.0), force);")
await act("ui_accept")
var force = c.material.get_shader_parameter("force")
oui(force != null and force > 0.2, "Un appui met force à 1")
await sec(1)
oui(proche(float(c.material.get_shader_parameter("force")), 0, 0.02), "Puis elle redescend à 0", "Anime « shader_parameter/force » avec un Tween.")
var d = autre()
await deux()
oui(d.material != c.material, "Chaque personnage a son propre matériau")

#### touches
noms: action
var evenements = InputMap.action_get_events(c.action) if InputMap.has_action(c.action) else []
if not oui(evenements.size() > 0, "L'action du bouton existe et a une touche"): return
var avant = c.text
oui(avant != "", "Le bouton affiche la touche actuelle")
c.pressed.emit()
await deux()
oui(c.text != avant, "Au clic, il demande d'appuyer sur une touche")
await appui(KEY_ESCAPE)
oui(c.text == avant, "Échap annule", "Il affiche « %s »." % c.text)
c.pressed.emit()
await deux()
await appui(KEY_G)
var g = InputEventKey.new()
g.keycode = KEY_G
g.physical_keycode = KEY_G
oui(InputMap.event_is_action(g, c.action), "La nouvelle touche remplace l'ancienne", "InputMap.action_erase_events(), puis action_add_event().")
oui(InputMap.action_get_events(c.action).size() == 1, "L'ancienne touche ne marche plus")
oui(c.text != avant and c.text.contains("G"), "Le bouton affiche la nouvelle touche", "Il affiche « %s »." % c.text)
InputMap.action_erase_events(c.action)
autre({"action": c.action})
await deux()
oui(InputMap.event_is_action(g, c.action), "Le choix est retrouvé au lancement suivant", "Enregistre-le dans un ConfigFile, et relis-le dans _ready().")

#### traduction
var cle = n("Titre").text
if not oui(cle != "" and cle == cle.to_upper() and not cle.contains(" "), "Le Label contient une clé, comme MENU_JOUER", "Il contient « %s »." % cle): return
var premiere = tr(cle)
oui(premiere != cle, "La clé a une traduction", "Ajoute-la avec traduction.add_message(), puis TranslationServer.add_translation().")
n("Langue").pressed.emit()
await deux()
var seconde = tr(cle)
oui(seconde != premiere and seconde != cle, "Le bouton passe à l'autre langue")
n("Langue").pressed.emit()
await deux()
oui(tr(cle) == premiere, "Un deuxième clic revient à la première")

#### projet-finitions
noms: sauvegarde.gd: enregistrer(0), charger(0)
var sauvegarde = global("Sauvegarde")
if sauvegarde == null or global("Fondu") == null: return
var partie = global("Partie")
var voyage = global("Voyage")
oui(n("Continuer").disabled, "Continuer est désactivé sans sauvegarde")
partie.pieces = 12
voyage.scene_controle = s.scene_file_path
sauvegarde.enregistrer()
partie.pieces = 0
sauvegarde.charger()
oui(partie.pieces == 12, "La sauvegarde rend les pièces", "Après enregistrer() puis charger(), Partie.pieces vaut %s au lieu de 12." % partie.pieces)
var titre = load(s.scene_file_path).instantiate()
s.add_child(titre)
await deux()
oui(not n("Continuer", titre).disabled, "Continuer s'active quand une sauvegarde existe")
titre.queue_free()
for nom in DirAccess.get_files_at("user://"): FileAccess.open("user://" + nom, FileAccess.WRITE).store_string("abîmé")
sauvegarde.charger()
oui(true, "Une sauvegarde abîmée ne bloque pas le jeu")
var menu = scene("menu_pause.tscn")
s.add_child(menu)
await deux()
oui(not menu.visible, "Le menu de pause est caché au départ")
await act("ui_cancel")
oui(menu.visible and get_tree().paused, "Échap ouvre le menu de pause")
n("Reprendre", menu).pressed.emit()
await deux()
oui(not menu.visible and not get_tree().paused, "Reprendre relance le jeu")
var ancienne = s.get_instance_id()
n("Nouvelle").pressed.emit()
await sec(2)
oui(get_tree().current_scene and get_tree().current_scene.get_instance_id() != ancienne, "Nouvelle partie lance le jeu, avec un fondu")

#### profileur
noms: points, compter_paires(0)
c.set_process(false)
var nuage: Array[Vector2] = []
for i in 400: nuage.append(Vector2(randf_range(0, 900), randf_range(0, 900)))
c.points = nuage
var juste = 0
for i in 400:
	for j in range(i + 1, 400):
		if nuage[i].distance_to(nuage[j]) < 50: juste += 1
oui(c.compter_paires() == juste, "Le nombre de paires est juste", "Pour 400 points, j'en trouve %s et ta fonction %s. Vérifie les neuf cases voisines, et ne compte chaque paire qu'une fois." % [juste, c.compter_paires()])
nuage = []
for i in 1500: nuage.append(Vector2(randf_range(0, 5000), randf_range(0, 5000)))
c.points = nuage
var debut = Time.get_ticks_usec()
var total = 0
for i in 1500:
	for j in range(i + 1, 1500):
		if nuage[i].distance_to(nuage[j]) < 50: total += 1
var lent = Time.get_ticks_usec() - debut
debut = Time.get_ticks_usec()
c.compter_paires()
var vite = Time.get_ticks_usec() - debut
oui(vite * 3 < lent, "La fonction est au moins trois fois plus rapide que la version de départ", "Pour 1500 points : %d ms contre %d ms." % [vite / 1000, lent / 1000])

#### reserve
noms: reserve.gd: creees, prendre(0) | balle.gd: signal finie
var reserve = n("Reserve")
await sec(1.5)
var nombre = reserve.creees
oui(nombre > 0, "La réserve crée des balles")
await sec(1.5)
oui(reserve.creees == nombre, "Le nombre de balles créées cesse d'augmenter", "Il est passé de %s à %s. Range les balles finies dans le tableau des balles libres." % [nombre, reserve.creees])
oui(tous("Node", reserve).size() < nombre * 3 + 10, "Les balles finies sont réutilisées, et non recréées")
var a = reserve.prendre()
var b = reserve.prendre()
oui(a != b and a != null, "prendre() donne une balle différente à chaque fois")

#### hors-ecran
note: la fluidité avec 200 ennemis, à mesurer avec le profileur.
var veilleur = t("VisibleOnScreenNotifier2D", c)
c.global_position = Vector2(-90000, -90000)
await w(5)
veilleur.screen_exited.emit()
await deux()
oui(not c.is_physics_processing(), "Hors de l'écran, l'ennemi dort", "set_physics_process(false) au départ, et quand screen_exited est émis.")
veilleur.screen_entered.emit()
await deux()
oui(c.is_physics_processing(), "Il se réveille en entrant à l'écran")
veilleur.screen_exited.emit()
await deux()
oui(not c.is_physics_processing(), "Il se rendort en sortant")
var d = load(c.scene_file_path if c.scene_file_path else s.scene_file_path).instantiate()
d.position = Vector2(-90000, -90000)
s.add_child(d)
await deux()
oui(not d.is_physics_processing(), "Un nouvel ennemi loin de l'écran commence endormi")

#### chargement
var arrive = await attend(func(): return get_tree().current_scene and get_tree().current_scene.scene_file_path.get_file() != ATTENDU.scene, 10)
oui(arrive, "Le niveau s'affiche quand le chargement est fini", "Quand l'état est THREAD_LOAD_LOADED, utilise load_threaded_get(), puis change_scene_to_packed().")
oui(code("chargement.gd").contains("load_threaded_request"), "Le chargement se fait en arrière-plan", "Utilise ResourceLoader.load_threaded_request().")
oui(code("chargement.gd").contains("Barre") or code("chargement.gd").contains("value"), "La barre reçoit l'avancement")

#### tests-auto
noms: reussis, rates, verifier(3)
var essais = c.get_script().get_script_method_list().filter(func(m): return m.name.begins_with("test_"))
oui(essais.size() >= 2, "Il y a au moins deux fonctions dont le nom commence par test_", "J'en trouve %s." % essais.size())
oui(c.reussis + c.rates >= essais.size() and c.reussis > 0, "Toutes sont lancées automatiquement", "Parcours get_method_list() et appelle celles qui commencent par test_.")
oui(int(c.reussis) in nb(sortie()), "Le bilan s'affiche")
var avant = c.rates
c.verifier("test du site", 1, 2)
oui(c.rates == avant + 1, "verifier() compte un échec quand les valeurs diffèrent")
avant = c.reussis
c.verifier("test du site", 3, 3)
oui(c.reussis == avant + 1, "Elle compte une réussite quand elles sont égales")

#### outils-debug
oui(not c.visible, "La console est cachée au départ")
await appui(KEY_F1)
oui(c.visible, "F1 l'ouvre")
var saisie = n("Saisie")
var commandes = dico(c)
oui(commandes.size() >= 3, "Un dictionnaire relie au moins trois commandes à des fonctions")
efface()
saisie.text_submitted.emit("commande_inconnue")
await deux()
oui(sortie() != "" or texte(c).to_lower().contains("inconnu"), "Une commande inconnue reçoit une réponse claire")
if oui(commandes.has("vitesse"), "La commande « vitesse » existe"):
	saisie.text_submitted.emit("vitesse 2")
	await deux()
	oui(proche(Engine.time_scale, 2), "« vitesse 2 » double la vitesse du jeu", "Découpe la saisie avec split(\" \"), puis change Engine.time_scale.")
	Engine.time_scale = 1
await appui(KEY_F1)
oui(not c.visible, "F1 la referme")
oui(code("console.gd").contains("is_debug_build"), "Elle est supprimée dans la version publiée", "Vérifie OS.is_debug_build() dans _ready().")

#### equilibrage
var l = Array(lignes()).filter(func(x): return x.contains("%"))
if not oui(l.size() >= 3, "Le pourcentage de victoires s'affiche pour trois ennemis", "Écris une ligne par ennemi, avec le signe %."): return
var taux = l.slice(-3).map(func(x):
	var m = RegEx.create_from_string("(\\d+)([.,]\\d+)?\\s*%").search(x)
	return m.get_string(1).to_int() if m else -1)
taux.sort()
for paire in [[2, 95], [1, 80], [0, 60]]:
	oui(absf(taux[paire[0]] - paire[1]) <= 6, "Un ennemi donne environ %s %% de victoires" % paire[1], "Tu en es à %s %%. Change un peu sa vie ou ses dégâts, puis relance." % taux[paire[0]])

#### export
note: la version Web, l'envoi sur itch.io et les essais sur d'autres appareils.
oui(ProjectSettings.get_setting("application/config/version", "") != "", "Le jeu a un numéro de version", "Projet > Paramètres du projet > Application > Config > Version.")
var reglages = ConfigFile.new()
if oui(reglages.load("res://export_presets.cfg") == OK, "Un préréglage d'exportation est enregistré", "Projet > Exporter > Ajouter."):
	var types = []
	for section in reglages.get_sections():
		if reglages.has_section_key(section, "platform"): types.append(reglages.get_value(section, "platform"))
	oui("Web" in types, "Il y a un préréglage Web")
	oui(types.size() >= 2, "Il y en a un autre pour ton système")

#### projet-grand-jeu
noms: statistiques.gd: etat(0), restaurer(1)
note: les régions, les boss et la publication, que seuls des joueurs peuvent juger.
var stats = global("Statistiques")
var bus = global("Evenements")
if stats == null or bus == null: return
oui(dit("réussi"), "Tes tests se lancent et affichent leur bilan")
oui(c.get_script().get_script_method_list().filter(func(m): return m.name.begins_with("test_")).size() >= 3, "Il y a des tests pour le sac, les quêtes et la sauvegarde")
if "rates" in c: oui(c.rates == 0, "Ils réussissent tous", "%s test(s) échouent." % c.rates)
var avant = stats.etat()
bus.ennemi_vaincu.emit("Rat")
await sec(0.3)
var apres = stats.etat()
oui(avant is Dictionary and avant != apres, "Les statistiques comptent les ennemis et le temps")
stats.restaurer(avant)
var relu = stats.etat()
var pareil = true
for k in avant:
	if not (avant[k] is float) and avant[k] != relu.get(k): pareil = false
oui(pareil, "restaurer() remet les statistiques sauvegardées")
var ecran_fin = scene("fin.tscn")
s.add_child(ecran_fin)
await deux()
oui(nb(n("Bilan", ecran_fin).text).size() >= 3, "L'écran de fin affiche le bilan")
oui(relie(n("Titre", ecran_fin), "pressed"), "Son bouton revient au titre")
`);
