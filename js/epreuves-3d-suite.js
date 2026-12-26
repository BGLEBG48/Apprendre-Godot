"use strict";

// Épreuves des modules 5 à 8 du parcours 3D.
ajouterEpreuves(String.raw`
#### tir-instantane
noms: cible.gd: vie, blesser(1)
if not action("tirer"): return
var cible = n("Cible")
c.global_transform = Transform3D(Basis.IDENTITY, Vector3(900, 50, 0))
cible.global_position = c.global_position + Vector3(0, 0, -8)
cible.vie = 100
await w(5)
var images_avant = tous("MeshInstance3D").size()
await act("tirer")
oui(cible.vie < 100, "Un tir touche la cible au centre de l'écran", "Lance le rayon avec intersect_ray(), depuis la caméra vers -global_basis.z.")
oui(tous("MeshInstance3D").size() > images_avant, "Une marque apparaît au point d'impact")
await sec(1)
cible.vie = 100
touche("tirer", true)
await sec(1)
touche("tirer", false)
oui(cible.vie < 100 and cible.vie > 70, "La cadence de tir est limitée", "En une seconde, la cible a perdu %s points de vie." % (100 - cible.vie))
cible.vie = 1
cible.blesser(5)
await deux()
oui(not is_instance_valid(cible), "Une cible sans vie disparaît")
rapide(3)
await sec(6)
oui(tous("MeshInstance3D").size() <= images_avant, "Les marques s'effacent après 5 secondes")

#### projectile-3d
if not action("tirer"): return
c = par("lanceur.gd")
c.global_position = Vector3(900, 50, 0)
await w(3)
touche("tirer", true)
await deux()
touche("tirer", false)
var boules = nes_de("boule_de_feu.gd")
if not oui(boules.size() == 1, "« tirer » lance une boule"): return
var boule = boules[0]
oui(boule.global_position.z < c.global_position.z - 0.5, "Elle part devant le personnage", "Décale-la de -global_basis.z.")
var z = boule.global_position.z
await sec(0.2)
oui(boule.global_position.z < z - 0.5, "Elle avance vers -z")
await sec(3.2)
oui(not is_instance_valid(boule), "Sans rien toucher, elle disparaît après 3 secondes")
bloc(c.global_position + Vector3(0, 0, -6), Vector3(4, 4, 0.5))
var pres = cobaye(c.global_position + Vector3(1.6, 0, -5))
var loin = cobaye(c.global_position + Vector3(30, 0, -5))
await w(3)
await act("tirer")
await sec(1)
oui(nes_de("boule_de_feu.gd").is_empty(), "Elle disparaît contre un mur")
oui(pres.coups == 1, "L'explosion blesse tout ce qui est à moins de 3 mètres", "Parcours le groupe « blessable » et appelle blesser().")
oui(loin.coups == 0, "Elle ne blesse pas ce qui est loin")

#### epee-3d
noms: cibles_touchees(0)
if not action("attaquer"): return
c.global_transform = Transform3D(Basis.IDENTITY, Vector3(900, 50, 0))
var devant = cobaye(c.global_position + Vector3(0, 0, -1.5))
var cote = cobaye(c.global_position + Vector3(1.0, 0, -1.0))
var derriere = cobaye(c.global_position + Vector3(0, 0, 1.5))
var loin = cobaye(c.global_position + Vector3(0, 0, -5))
await w(2)
var liste = c.cibles_touchees()
oui(devant in liste and cote in liste, "Une cible proche, dans un angle de 60 degrés, est touchée")
oui(not derriere in liste, "Une cible derrière ne l'est pas", "Compare l'angle avec -global_basis.z.")
oui(not loin in liste, "Une cible à plus de 2 mètres ne l'est pas")
var lame = n("Lame")
var angle = lame.rotation
touche("attaquer", true)
await deux()
oui(devant.coups == 0, "Les dégâts ne partent pas au début du geste", "Applique-les au milieu du Tween, avec tween_callback().")
touche("attaquer", false)
var angles = await suivi(lame, "rotation:y", 0.3)
oui(change(angles), "La lame est animée")
await sec(1)
oui(devant.coups == 1, "Un coup blesse une seule fois")
oui(lame.rotation.distance_to(angle) < 0.1, "La lame revient à sa place")

#### verrouillage
noms: cible
if not action("verrouiller"): return
c.global_transform = Transform3D(Basis.IDENTITY, Vector3(900, 50, 0))
var face = cobaye(c.global_position + Vector3(2, 0, -8), "ennemis")
var bord = cobaye(c.global_position + Vector3(6, 0, -5), "ennemis")
var loin = cobaye(c.global_position + Vector3(0, 0, -60), "ennemis")
await w(2)
await act("verrouiller")
if not oui(c.cible == face, "La cible choisie est la plus proche de l'avant de la caméra", "Compare les directions avec dot(), et ignore les ennemis à plus de 15 mètres."): return
await sec(1)
var vers = c.global_position.direction_to(face.global_position)
oui((-c.global_basis.z).dot(vers) > 0.98, "Le pivot se tourne vers elle")
await act("verrouiller")
oui(c.cible == null, "Un deuxième appui annule")
await act("verrouiller")
face.global_position.z -= 100
await w(5)
oui(c.cible == null, "Une cible trop loin est abandonnée")
face.queue_free()
bord.queue_free()
await act("verrouiller")
await w(3)
oui(c.cible == null, "Sans ennemi proche, rien n'est verrouillé")

#### navigation-3d
var region = n("Region")
var ennemi = n("Ennemi")
if not oui(region.navigation_mesh != null, "La région a un NavigationMesh"): return
for i in 200:
	if not region.is_baking() and region.navigation_mesh.get_polygon_count() > 0: break
	OS.delay_msec(10)
	await w(1)
if not oui(region.navigation_mesh.get_polygon_count() > 0, "Le maillage de navigation est calculé", "Appelle bake_navigation_mesh(), avec les collisions comme source."): return
var mur = n("Mur")
ennemi.global_position = mur.global_position + Vector3(0, 0.8, 5)
var but = mur.global_position + Vector3(0, 0.8, -5)
await chemin_pret(ennemi.get_world_3d().navigation_map, ennemi.global_position, but)
var heros = bloc(but, Vector3(0.6, 1.6, 0.6), "heros")
var ecart = ennemi.global_position.distance_to(but)
var x_max = 0.0
for i in 300:
	await w(1)
	x_max = maxf(x_max, absf(ennemi.global_position.x - mur.global_position.x))
oui(ennemi.global_position.distance_to(but) < 2.5, "L'ennemi rejoint le héros de l'autre côté du mur", "Il est encore à %.1f mètres." % ennemi.global_position.distance_to(but))
oui(x_max > 1, "Il contourne le mur")
oui(absf(angle_difference(ennemi.rotation.y, 0)) < 1.6, "Il regarde dans la direction où il marche")

#### vision-3d
noms: alerte, voit(1), entendre(2)
c.global_transform = Transform3D(Basis.IDENTITY, Vector3(900, 50, 0))
var cible = bloc(c.global_position + Vector3(0, 0, -5), null, "heros")
await w(3)
if not oui(c.voit(cible) == true, "Le garde voit le héros devant lui"): return
var couleur = n("Image").get_active_material(0).albedo_color if n("Image").get_active_material(0) else null
var avant = c.alerte
await w(15)
var pres = c.alerte - avant
oui(pres > 0, "La jauge monte quand il le voit")
oui(n("Image").get_active_material(0).albedo_color != couleur, "Le garde change de couleur")
cible.global_position.z = c.global_position.z + 5
await w(3)
oui(c.voit(cible) == false, "Il ne voit pas derrière lui")
avant = c.alerte
await sec(0.4)
oui(c.alerte < avant or c.alerte == 0, "La jauge redescend ensuite")
await sec(5)
cible.global_position.z = c.global_position.z - 11
await w(3)
avant = c.alerte
await w(15)
oui(c.alerte - avant < pres, "Elle monte moins vite quand il est loin")
cible.global_position.z = c.global_position.z - 5
bloc(c.global_position + Vector3(0, 0, -2.5), Vector3(4, 4, 0.3))
await w(3)
oui(c.voit(cible) == false, "Un mur le cache")
await sec(5)
avant = c.alerte
c.entendre(c.global_position + Vector3(2, 0, 0), 0.5)
var bruit = c.alerte - avant
oui(bruit > 0.05, "Un bruit proche augmente l'alerte")
avant = c.alerte
c.entendre(c.global_position + Vector3(500, 0, 0), 0.5)
oui(c.alerte <= avant + 0.001, "Un bruit lointain ne s'entend pas")
for i in 40: c.entendre(c.global_position, 1.0)
oui(c.alerte <= 1.0, "La jauge ne dépasse pas 1")

#### vie-au-dessus
noms: barre.gd: cible, decalage
var barre = n("Barre")
var camera = n("Camera3D")
var cible = barre.cible
if not oui(cible, "La barre connaît sa cible"): return
camera.global_transform = Transform3D(Basis.IDENTITY, Vector3(900, 50, 0))
cible.global_position = camera.global_position + Vector3(0, -2, -8)
await deux()
var ecran = camera.unproject_position(cible.global_position + barre.decalage)
oui(barre.visible, "La barre est visible devant la caméra")
oui((barre.position + barre.size / 2).distance_to(ecran) < 70, "Elle est placée au-dessus de l'ennemi", "Utilise camera.unproject_position().")
cible.global_position.x += 3
var avant = barre.position
await deux()
oui(barre.position.x > avant.x + 5, "Elle suit l'ennemi")
cible.global_position = camera.global_position + Vector3(0, -2, 8)
await deux()
oui(not barre.visible, "Elle se cache quand il est derrière la caméra", "camera.is_position_behind(point)")
cible.global_position = camera.global_position + Vector3(0, -2, -60)
await deux()
oui(not barre.visible, "Elle se cache au-delà de 20 mètres")

#### projet-arene-3d
noms: classe Sante: vie, maximum, blesser(2), signal changee, signal epuisee
note: l'archer, le gardien et ses deux phases.
var heros = n("Heros")
var squelette = n("Squelette")
var vie_heros = heros.get_node("Sante")
var debut = vie_heros.vie
await sec(0.5)
await chemin_pret(heros.get_world_3d().navigation_map, squelette.global_position, squelette.global_position + Vector3(6, 0.5, 0))
heros.global_position = squelette.global_position + Vector3(6, 0.5, 0)
heros.velocity = Vector3.ZERO
var ecart = heros.global_position.distance_to(squelette.global_position)
oui(await attend(func(): return squelette.global_position.distance_to(heros.global_position) < ecart - 1, 5), "Le squelette poursuit le héros")
oui(await attend(func(): return vie_heros.vie < debut, 8), "Il frappe quand il est assez près")
oui(nb(str(n("Vie").value)).size() > 0 and proche(n("Vie").value, vie_heros.vie, 0.6), "La barre de vie du héros suit")
vie_heros.vie = vie_heros.maximum
if not action("attaquer"): return
squelette.set_physics_process(false)
await sec(1)
var sante = squelette.get_node("Sante")
sante.maximum = 50
sante.vie = 50
await sec(0.5)
heros.velocity = Vector3.ZERO
var epee = n("Epee")
squelette.global_position = heros.global_position - epee.global_basis.z * 1.4
await act("attaquer")
await sec(0.6)
oui(sante.vie < 50, "L'épée blesse l'ennemi devant le héros")
sante.blesser(999, heros.global_position)
await sec(0.7)
sante = squelette.get_node("Sante") if is_instance_valid(squelette) else null
if sante: sante.blesser(999, heros.global_position)
await sec(0.5)
oui(not is_instance_valid(squelette), "Un ennemi sans vie disparaît")
for e in get_tree().get_nodes_in_group("ennemis"): e.queue_free()
await deux()
oui(n("Message").visible, "La victoire est annoncée quand il ne reste plus d'ennemi")

#### gridmap
var grille = t("GridMap")
if not oui(grille, "La scène a un GridMap"): return
if not oui(grille.mesh_library and grille.mesh_library.get_item_list().size() >= 2, "Il a une MeshLibrary avec plusieurs blocs", "Scène > Exporter sous > MeshLibrary, puis choisis-la dans l'inspecteur du GridMap."): return
oui(grille.get_used_cells().size() >= 30, "Le village est construit", "Je compte %s blocs. Il en faut au moins trente pour trois maisons." % grille.get_used_cells().size())
oui(Array(grille.mesh_library.get_item_list()).any(func(i): return grille.mesh_library.get_item_shapes(i).size() > 0), "Les blocs ont des collisions", "Ajoute un StaticBody3D avec sa forme sous chaque bloc avant l'export.")
oui(tous("MeshInstance3D").size() > 0, "Quelques objets sont posés librement, hors de la grille")

#### terrain-bruit
noms: taille, amplitude, hauteur(2)
var image_terrain = n("Image")
if not oui(image_terrain.mesh and image_terrain.mesh.get_surface_count() > 0, "Le terrain a une image"): return
var boite = image_terrain.mesh.get_aabb()
oui(boite.size.x > c.taille * 0.9 and boite.size.z > c.taille * 0.9 and boite.size.y > 0.5, "Il est grand et vallonné", "Il mesure %s." % boite.size.snappedf(0.1))
var donnees = image_terrain.mesh.surface_get_arrays(0)
oui(donnees[Mesh.ARRAY_NORMAL] != null, "Ses normales sont calculées", "outil.generate_normals()")
var couleurs = {}
if donnees[Mesh.ARRAY_COLOR] != null:
	for x in donnees[Mesh.ARRAY_COLOR]: couleurs[x.to_html()] = true
oui(couleurs.size() >= 2, "Ses points ont une couleur selon leur hauteur", "outil.set_color() avant outil.add_vertex().")
await w(3)
var justes = 0
for p in [Vector2(3, 5), Vector2(-8, 2), Vector2(6, -9), Vector2(0, 0)]:
	var question = PhysicsRayQueryParameters3D.create(c.global_position + Vector3(p.x, 90, p.y), c.global_position + Vector3(p.x, -90, p.y))
	var touche_sol = c.get_world_3d().direct_space_state.intersect_ray(question)
	if touche_sol and absf(touche_sol.position.y - c.global_position.y - c.hauteur(p.x, p.y)) < 0.5: justes += 1
oui(justes == 4, "La collision suit exactement le relief", "Donne les mêmes hauteurs à HeightMapShape3D.map_data, dans le même ordre.")
var milieu = 0.0
var bord = 0.0
for i in 24:
	var sens = Vector2.RIGHT.rotated(i * TAU / 24)
	milieu += c.hauteur(sens.x * c.taille * 0.15, sens.y * c.taille * 0.15)
	bord += c.hauteur(sens.x * c.taille * 0.49, sens.y * c.taille * 0.49)
oui(bord < milieu, "Les bords descendent pour former une île")

#### foret-multimesh
note: la fluidité, à comparer dans l'éditeur.
var foret = c.multimesh
if not oui(foret and foret.mesh, "La forêt a un MultiMesh avec une forme d'arbre"): return
oui(foret.instance_count >= 1000, "Elle contient des milliers d'arbres", "J'en compte %s." % foret.instance_count)
if DisplayServer.get_name() == "headless": return
var places = {}
var tailles = {}
var angles = {}
for i in mini(200, foret.instance_count):
	var tr = foret.get_instance_transform(i)
	places[tr.origin.snappedf(0.1)] = true
	tailles[snappedf(tr.basis.get_scale().y, 0.01)] = true
	angles[snappedf(tr.basis.get_euler().y, 0.05)] = true
oui(places.size() > 150, "Chaque arbre a sa place")
oui(tailles.size() > 10, "Leur taille varie")
oui(angles.size() > 10, "Leur rotation varie")
oui(code("foret.gd").contains("Noise"), "Un bruit dessine des clairières", "Utilise FastNoiseLite et garde seulement les points où le bruit est positif.")

#### poser-au-sol
noms: sol_en(2)
await w(10)
var sol = c.sol_en(0, 0)
oui(sol is Dictionary and sol.has("position") and sol.has("normal"), "sol_en() trouve le sol et sa normale")
oui(c.sol_en(9999, 9999).is_empty(), "Au-dessus du vide, elle ne renvoie rien")
var objets = c.get_children().filter(func(x): return x.owner == null and x is Node3D and not x is CollisionObject3D)
if not oui(objets.size() >= 10, "Des objets sont posés au hasard", "J'en compte %s." % objets.size()): return
var plus_pres = INF
var poses = true
for i in objets.size():
	var ici = c.sol_en(objets[i].global_position.x, objets[i].global_position.z)
	if ici.is_empty() or absf(ici.position.y - objets[i].global_position.y) > 1: poses = false
	for j in range(i + 1, objets.size()):
		plus_pres = minf(plus_pres, objets[i].global_position.distance_to(objets[j].global_position))
oui(poses, "Ils touchent tous le sol")
oui(plus_pres > 1, "Ils gardent une distance entre eux", "Deux objets sont à %.1f mètre l'un de l'autre." % plus_pres)

#### nager
noms: niveau_eau, air
c.global_position = Vector3(900, 50, 0)
c.niveau_eau = 60.0
c.velocity = Vector3.ZERO
await sec(0.7)
oui(c.global_position.y > 49.8, "Sous l'eau, le héros remonte au lieu de couler", "Remplace la gravité par une poussée vers le haut.")
var air = c.air
await sec(0.5)
oui(c.air < air, "Sa réserve d'air baisse")
c.velocity = Vector3(20, 0, 0)
await sec(0.7)
oui(c.velocity.x < 10, "L'eau le freine")
if action("plonger"):
	touche("plonger", true)
	await sec(0.8)
	var y = c.global_position.y
	await sec(0.4)
	touche("plonger", false)
	oui(c.global_position.y < y, "Maj le fait plonger")
touche("ui_accept", true)
await sec(0.6)
var vite = c.velocity.y
touche("ui_accept", false)
oui(vite > 0.5, "Espace le fait monter")
c.niveau_eau = -500.0
c.velocity = Vector3.ZERO
air = c.air
await sec(0.4)
oui(c.velocity.y < -2, "Hors de l'eau, il retombe normalement")
oui(c.air > air, "Il reprend son souffle")

#### meteo
noms: changer()
var meteos = dico(c)
if not oui(meteos.size() >= 3, "Trois météos sont décrites dans un dictionnaire"): return
await sec(0.3)
var soleil = n("Soleil")
var pluie = n("Pluie")
var lumieres = {}
var pluies = {}
for nom in meteos:
	var avant = soleil.light_energy
	c.changer(nom, 0.4)
	if lumieres.size() == 1:
		await sec(0.15)
		var milieu = soleil.light_energy
		await sec(0.4)
		oui(milieu != avant and milieu != soleil.light_energy, "La lumière change peu à peu", "Anime light_energy avec un Tween.")
	await sec(0.6)
	lumieres[snappedf(soleil.light_energy, 0.01)] = true
	pluies[pluie.emitting] = true
oui(lumieres.size() >= 2, "Chaque météo a sa lumière")
oui(pluies.size() == 2, "Il ne pleut que par mauvais temps")
var camera = get_viewport().get_camera_3d()
if oui(camera, "La scène a une caméra"):
	camera.global_position += Vector3(30, 0, 0)
	await deux()
	oui(absf(pluie.global_position.x - camera.global_position.x) < 3, "La pluie suit la caméra")
oui(n("WorldEnvironment").environment and n("WorldEnvironment").environment.fog_enabled, "Le brouillard est activé")

#### entrer-batiment
noms: entrer(1), sortir(0)
var heros = n("Heros")
var dehors = n("Exterieur")
heros.global_position = Vector3(3, 0, 7)
c.entrer(ou("maison.tscn"))
await deux()
oui(not dehors.visible, "Entrer cache l'extérieur")
oui(not dehors.can_process(), "L'extérieur s'arrête de tourner", "process_mode = Node.PROCESS_MODE_DISABLED")
var maison = nes_de("maison.tscn")
if not oui(maison.size() == 1, "L'intérieur est ajouté à la scène"): return
oui(heros.global_position.distance_to(n("Entree", maison[0]).global_position) < 0.5, "Le héros est placé sur le marqueur Entree")
c.sortir()
await deux()
oui(nes_de("maison.tscn").is_empty(), "Sortir supprime l'intérieur")
oui(dehors.visible and dehors.can_process(), "L'extérieur reprend")
oui(heros.global_position.distance_to(Vector3(3, 0, 7)) < 0.5, "Le héros revient là où il était")

#### projet-ile
noms: terrain.gd: taille, hauteur(2)
note: la place des lieux et des cristaux, que seule l'exploration peut juger.
var terrain = n("Terrain")
var heros = n("Heros")
await sec(1)
oui(heros.global_position.y > terrain.hauteur(heros.global_position.x, heros.global_position.z) - 0.5, "Le héros commence sur l'île, et non dessous")
var sommet = -INF
var rivage = -INF
for i in 400:
	var p = Vector2.RIGHT.rotated(i * 0.7) * sqrt(i / 400.0) * terrain.taille * 0.45
	sommet = maxf(sommet, terrain.hauteur(p.x, p.y))
for i in 24:
	var p = Vector2.RIGHT.rotated(i * TAU / 24) * terrain.taille * 0.5
	rivage = maxf(rivage, terrain.hauteur(p.x, p.y))
oui(sommet > 4, "Elle a du relief", "Le point le plus haut est à %.1f mètres." % sommet)
oui(rivage < 1, "Ses bords descendent vers la mer")
var foret = n("Foret").multimesh
if oui(foret and foret.instance_count >= 200, "La forêt est plantée"):
	var noyes = 0
	for i in foret.instance_count:
		var o = foret.get_instance_transform(i).origin
		if terrain.hauteur(o.x, o.z) < 0.3: noyes += 1
	oui(noyes == 0, "Aucun arbre n'est dans l'eau", "%s arbres sont trop bas." % noyes)
oui(n("Eau").mesh and n("Eau").mesh.get_aabb().size.x >= terrain.taille, "La mer entoure l'île")
var angle = n("Soleil").rotation
await sec(1)
oui(n("Soleil").rotation != angle, "Le soleil se déplace")

#### dialogue-camera
var jeu = n("CameraJeu")
var gros_plan = n("CameraDialogue")
var a = n("Heros")
var b = n("Habitant")
b.global_position = a.global_position + Vector3(3, 0, 0)
jeu.make_current()
await act("ui_accept")
if not oui(gros_plan.is_current(), "Espace passe à la caméra de dialogue", "gros_plan.make_current()"): return
await sec(1.5)
oui((-a.global_basis.z).dot(a.global_position.direction_to(b.global_position)) > 0.95 and (-b.global_basis.z).dot(b.global_position.direction_to(a.global_position)) > 0.95, "Les deux personnages se regardent")
var milieu = (a.global_position + b.global_position) / 2
oui((-gros_plan.global_basis.z).dot(gros_plan.global_position.direction_to(milieu)) > 0.7, "La caméra les cadre tous les deux")
var place = gros_plan.global_position
oui(place.distance_to(jeu.global_position) > 0.3, "Elle s'est déplacée vers eux")
await act("ui_accept")
await w(8)
oui(gros_plan.global_position.distance_to(place) > 0.01, "À la fin, elle fait le chemin inverse")
await sec(2)
oui(jeu.is_current(), "La caméra du jeu reprend la main")

#### boussole
noms: boussole.gd: objectif, largeur
var boussole = n("Boussole")
var repere = n("Repere")
var camera = n("Camera3D")
var but = boussole.objectif
if not oui(but, "La boussole connaît l'objectif"): return
camera.global_transform = Transform3D(Basis.IDENTITY, Vector3(900, 10, 0))
var lire = func(place):
	but.global_position = camera.global_position + place
	await deux()
	return repere.position.x
var face = await lire.call(Vector3(0, 0, -20))
var droite = await lire.call(Vector3(12, 0, -12))
var gauche = await lire.call(Vector3(-12, 0, -12))
var bord = await lire.call(Vector3(20, 0, 0))
var dos = await lire.call(Vector3(5, 0, 20))
var haut = await lire.call(Vector3(12, 40, -12))
oui(proche(face, boussole.largeur / 2, 30), "Un objectif devant est au centre", "Le repère est à %d, le centre à %d." % [face, boussole.largeur / 2])
oui(droite > face + 5 and gauche < face - 5, "Un objectif à droite est à droite, un objectif à gauche est à gauche")
oui(proche(dos, bord, 3), "Derrière, le repère reste au bord", "Limite l'angle avec clampf().")
oui(proche(haut, droite, 3), "La hauteur ne change rien", "Mets y à 0 avant de calculer l'angle.")
await lire.call(Vector3(0, 0, -20))
oui(20 in nb(repere.text), "La distance s'affiche en mètres", "Il affiche « %s » à 20 mètres." % repere.text)

#### objet-en-3d
noms: montrer(1)
note: la rotation à la souris.
var vue = n("SubViewport")
var socle = n("Socle")
oui(vue.own_world_3d, "Own World 3D est activé")
var petit = SphereMesh.new()
petit.radius = 0.2
petit.height = 0.4
c.montrer(petit)
await deux()
var images_socle = tous("MeshInstance3D", socle)
if not oui(images_socle.size() == 1 and images_socle[0].mesh == petit, "montrer() place un seul objet sur le Socle", "Vide le Socle avant d'ajouter le nouvel objet."): return
var camera = n("Camera3D", vue)
var pres = camera.position.distance_to(socle.position)
var q = socle.quaternion
await sec(0.5)
oui(socle.quaternion.angle_to(q) > 0.02, "Le socle tourne doucement")
var grand = BoxMesh.new()
grand.size = Vector3(6, 6, 6)
c.montrer(grand)
await deux()
oui(tous("MeshInstance3D", socle).size() == 1, "Le nouvel objet remplace l'ancien")
oui(camera.position.distance_to(socle.position) > pres * 2, "La caméra recule pour un grand objet", "Calcule la distance avec la taille de get_aabb().")

#### sauvegarde-3d
noms: monde.gd: sauvegarder(0), charger(0) | caisse.gd: etat(0), restaurer(1)
vide_user()
var monde = par("monde.gd")
var caisse = n("Caisse")
oui(caisse.is_in_group("sauvegarde"), "La caisse est dans le groupe « sauvegarde »")
caisse.freeze = true
caisse.global_transform = Transform3D(Basis(Vector3.UP, 1.0), Vector3(4, 5, 6))
await deux()
var avant = caisse.transform
monde.sauvegarder()
var liste = DirAccess.get_files_at("user://")
if not oui(liste.size() > 0, "sauvegarder() écrit un fichier"): return
var contenu = JSON.parse_string(FileAccess.get_file_as_string("user://" + liste[0]))
oui(contenu is Dictionary and contenu.has("version"), "C'est du JSON avec un numéro de version")
caisse.global_transform = Transform3D(Basis.IDENTITY, Vector3(-9, 1, 0))
await deux()
monde.charger()
oui(caisse.position.distance_to(avant.origin) < 0.05, "charger() remet la caisse à sa place", "Elle est en %s." % caisse.position.snappedf(0.1))
oui(caisse.quaternion.angle_to(avant.basis.get_rotation_quaternion()) < 0.05, "Elle retrouve aussi sa rotation")
caisse.free()
monde.charger()
oui(true, "Un objet disparu ne bloque pas la lecture")
FileAccess.open("user://" + liste[0], FileAccess.WRITE).store_string("abîmé")
monde.charger()
oui(true, "Un fichier abîmé non plus")

#### options-3d
noms: reglages.gd: sensibilite, champ, inverser, signal change
var reglages = global("Reglages")
if reglages == null: return
var recus = []
reglages.change.connect(func(): recus.append(1))
n("Champ").value = 100
await deux()
oui(proche(reglages.champ, 100, 0.5), "Le curseur Champ change le réglage", "Reglages.champ vaut %s." % reglages.champ)
oui(recus.size() > 0, "Le signal change est émis")
n("Inverser").button_pressed = true
await deux()
oui(reglages.inverser == true, "La case Inverser change le réglage")
var curseur = n("Sensibilite")
curseur.value = curseur.max_value
await deux()
oui(proche(reglages.sensibilite, curseur.max_value, 0.0001) and curseur.max_value < 1, "Le curseur Sensibilite aussi")
var relu = reglages.get_script().new()
add_child(relu)
oui(proche(relu.champ, 100, 0.5) and relu.inverser == true, "Les réglages sont relus au lancement suivant", "Enregistre-les à chaque changement dans un ConfigFile.")

#### cinematique
note: le rythme et l'émotion de ta scène.
var lecteur = t("AnimationPlayer")
if not oui(lecteur and lecteur.get_animation_list().size() > 0, "La scène a un AnimationPlayer avec une animation"): return
oui(tous("Camera3D").size() >= 2, "Il y a une caméra par plan", "J'en compte %s." % tous("Camera3D").size())
var plans = 0
var appels = 0
var pistes = 0
for nom in lecteur.get_animation_list():
	var a = lecteur.get_animation(nom)
	for i in a.get_track_count():
		pistes += 1
		if str(a.track_get_path(i)).ends_with(":current"): plans += 1
		if a.track_get_type(i) == Animation.TYPE_METHOD and a.track_get_key_count(i) > 0: appels += 1
oui(plans >= 2, "Les plans changent avec la propriété Current des caméras", "Dans l'animation, ajoute une piste Current pour chaque caméra.")
oui(appels > 0, "Une fonction est appelée à la fin", "Ajoute une piste d'appel de méthode.")
oui(pistes > plans + appels, "D'autres éléments bougent dans la scène")

#### monture
noms: monter(1), descendre(0)
var roues = tous("VehicleWheel3D", c)
oui(roues.size() == 4 and roues.filter(func(r): return r.use_as_steering).size() == 2 and roues.filter(func(r): return r.use_as_traction).size() == 2, "Deux roues tournent, deux roues poussent")
oui(proche(c.mass, 800, 50), "Le buggy pèse 800 kg", "Il pèse %s kg." % c.mass)
await arene(c)
await sec(1)
var personne = bloc(c.global_position + Vector3(6, 0, 0))
var immobile = await pousse(["ui_up"], c, 30)
oui(immobile.length() < 0.5, "Sans conducteur, il ne démarre pas")
c.monter(personne)
await deux()
oui(not personne.visible, "monter() cache le conducteur")
oui(n("Camera3D", c).is_current(), "La caméra du buggy prend la main")
var avant = -c.global_basis.z
touche("ui_up", true)
var depart = c.global_position
await sec(2)
var trajet = c.global_position - depart
var angle = c.global_rotation.y
touche("ui_left", true)
await sec(1.5)
touche("ui_left", false)
touche("ui_up", false)
oui(trajet.dot(avant) > 1, "La flèche haut le fait avancer", "Il a avancé de %.1f mètres." % trajet.dot(avant))
oui(absf(angle_difference(c.global_rotation.y, angle)) > 0.05, "Les flèches le font tourner")
c.descendre()
await deux()
oui(personne.visible and personne.global_position.distance_to(n("Sortie").global_position) < 3, "descendre() replace le conducteur à côté")

#### projet-aventure-3d
noms: partie.gd: cristaux, sauvegarder(1), charger(0) | habitant.gd: interagir(0)
note: les cinq étapes de l'histoire, l'introduction et la fin.
var partie = global("Partie")
if partie == null: return
var heros = n("Heros")
var habitant = n("Habitant")
if action("interagir"):
	heros.global_position = habitant.global_position + Vector3(0, 0.3, 1.4)
	heros.velocity = Vector3.ZERO
	await w(5)
	await act("interagir")
	oui(n("Dialogue").visible and n("Dialogue").text != "", "L'habitant parle quand on interagit avec lui")
var phrase = n("Dialogue").text
var compteur = n("Cristaux").text
var cristal = n("Cristal")
heros.global_position = cristal.global_position + Vector3(0, 0, 0.6)
heros.velocity = Vector3.ZERO
await sec(1.5)
oui(partie.cristaux.size() == 1, "Le cristal ramassé est compté par Partie", "Partie.cristaux en contient %s." % partie.cristaux.size())
oui(n("Cristaux").text != compteur, "L'interface affiche le nouveau total")
habitant.interagir()
await deux()
oui(n("Dialogue").text != phrase, "L'habitant dit autre chose quand on lui rapporte le cristal")
partie.sauvegarder(heros)
partie.cristaux = {}
partie.charger()
oui(partie.cristaux.size() == 1, "La sauvegarde retient les cristaux")
get_tree().reload_current_scene()
await deux()
await deux()
await w(5)
oui(n("Cristal") == null, "Le cristal ne revient pas après un rechargement")
await act("ui_cancel")
oui(get_tree().paused and mode_souris == Input.MOUSE_MODE_VISIBLE, "Échap met en pause et libère la souris")
await act("ui_cancel")
oui(not get_tree().paused, "Un deuxième appui reprend le jeu")

#### mesurer-3d
note: les mesures dans ton jeu, à noter toi-même.
await sec(0.6)
var label = n("Texte")
oui(nb(label.text).size() >= 5, "Les cinq mesures s'affichent", "Je lis : « %s »" % label.text.replace("\n", ", "))
var avant = c.visible
await act("ui_accept")
oui(c.visible != avant, "Une touche cache l'affichage")
await act("ui_accept")
oui(c.visible == avant, "La même touche le remontre")
var source = code("mesures.gd")
oui(source.contains("Performance.get_monitor"), "Les valeurs viennent de Performance.get_monitor()")

#### niveaux-detail
var detail = n("Detaille")
var simple = n("Simple")
oui(detail.mesh and simple.mesh, "Les deux versions ont un Mesh")
oui(proche(detail.visibility_range_end, 25, 3), "La version détaillée s'arrête à 25 mètres", "visibility_range_end vaut %s." % detail.visibility_range_end)
oui(proche(simple.visibility_range_begin, 25, 3), "La version simple prend le relais au même endroit")
oui(proche(simple.visibility_range_end, 120, 5), "Elle disparaît à 120 mètres")
oui(detail.visibility_range_fade_mode != 0 and simple.visibility_range_fade_mode != 0, "Le fondu est activé")
oui(simple.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_OFF, "La version simple n'a pas d'ombre")

#### occlusion
note: le nombre d'objets dessinés, à comparer dos au mur.
oui(ProjectSettings.get_setting("rendering/occlusion_culling/use_occlusion_culling", false), "L'occlusion est activée dans les paramètres du projet", "Rendu > Occlusion Culling > Use Occlusion Culling.")
var cache = t("OccluderInstance3D")
if oui(cache, "La scène a un OccluderInstance3D"):
	oui(cache.occluder != null, "Ses occluders sont calculés", "Clique sur Bake Occluders, ou donne-lui un BoxOccluder3D.")

#### lumieres-precalculees
note: le calcul lui-même. Il demande Godot sur ton ordinateur, car la version web ne sait pas le faire.
var cuisson = t("LightmapGI")
if not oui(cuisson, "La scène a un LightmapGI"): return
var lumieres = tous("Light3D")
oui(lumieres.size() > 0 and lumieres.any(func(l): return l.light_bake_mode == Light3D.BAKE_STATIC), "Une lumière est en mode Static", "Inspecteur de la lumière : Light > Bake Mode sur Static.")
oui(tous("LightmapProbe").size() > 0, "Il y a au moins une LightmapProbe")
oui(tous("MeshInstance3D").size() > 0, "La salle contient des objets à éclairer")

#### qualite-graphique
noms: qualite.gd: actuel, choisir(1), signal change
var qualite = global("Qualite")
if qualite == null: return
var recus = []
qualite.change.connect(func(): recus.append(1))
qualite.choisir("bas")
await deux()
var bas = [get_viewport().scaling_3d_scale, n("Camera3D").far, n("Soleil").directional_shadow_max_distance]
qualite.choisir("haut")
await deux()
var haut = [get_viewport().scaling_3d_scale, n("Camera3D").far, n("Soleil").directional_shadow_max_distance]
oui(bas[0] < haut[0], "« bas » réduit l'échelle de l'image", "get_viewport().scaling_3d_scale")
oui(get_viewport().msaa_3d != Viewport.MSAA_DISABLED, "« haut » active l'anticrénelage")
oui(bas[1] < haut[1], "La caméra voit moins loin en « bas »")
oui(bas[2] < haut[2], "Les ombres s'arrêtent plus près en « bas »")
oui(recus.size() == 2 and qualite.actuel == "haut", "Le signal change prévient la scène à chaque choix")

#### monde-morceaux
var heros = n("Heros")
heros.position = Vector3.ZERO
await images(5)
var debut = nes_de("morceau.tscn").size()
await images(120)
var morceaux = nes_de("morceau.tscn")
if not oui(morceaux.size() >= 9, "Des morceaux entourent le héros", "J'en compte %s." % morceaux.size()): return
oui(debut < morceaux.size(), "Ils arrivent un par un, pour ne pas ralentir le jeu")
var places = {}
for m in morceaux: places[m.position] = true
oui(places.size() == morceaux.size(), "Aucun morceau n'est créé deux fois")
heros.position = Vector3(2000, 0, 2000)
await images(150)
morceaux = nes_de("morceau.tscn")
oui(morceaux.any(func(m): return m.position.distance_to(heros.position) < 80), "D'autres apparaissent quand il se déplace")
oui(not morceaux.any(func(m): return m.position.distance_to(heros.position) > 1000), "Les morceaux trop loin sont retirés")
oui(morceaux.size() < 200, "Leur nombre reste limité")

#### export-3d
note: les essais sur trois machines, les images et la page itch.io.
oui(ProjectSettings.get_setting("application/config/version", "") != "", "Le jeu a un numéro de version", "Projet > Paramètres du projet > Application > Config > Version.")
var reglages = ConfigFile.new()
oui(reglages.load("res://export_presets.cfg") == OK, "Un préréglage d'exportation est enregistré", "Projet > Exporter > Ajouter.")
var credits = false
for f in fichiers:
	if f.get_file().to_lower().contains("credits") or f.get_file().to_lower().contains("crédits"): credits = true
oui(credits, "L'écran des crédits existe", "Crée une scène dont le nom contient « credits ».")

#### projet-grand-jeu-3d
noms: qualite.gd: actuel, choisir(1), signal change
note: le contenu, l'histoire et la publication, que seuls des joueurs peuvent juger.
var qualite = global("Qualite")
var partie = global("Partie")
if qualite == null or partie == null: return
var attente = n("Chargement")
oui(attente.visible, "L'écran de chargement s'affiche au début")
var recus = []
qualite.change.connect(func(): recus.append(1))
oui(await attend(func(): return not attente.visible, 12), "Il se cache quand le jeu est prêt")
oui(recus.size() > 0, "Une qualité est choisie au premier lancement")
var camera = n("Ile/Heros/Pivot/Bras/Camera3D")
qualite.choisir("bas")
await deux()
var pres = camera.far
qualite.choisir("haut")
await deux()
oui(camera.far > pres, "Changer la qualité agit sur la caméra du héros")
var avant = partie.cristaux.size()
var cristal = n("Cristal")
var heros = n("Heros")
heros.global_position = cristal.global_position + Vector3(0, 0.3, 0.6)
heros.velocity = Vector3.ZERO
await sec(1.5)
oui(partie.cristaux.size() == avant + 1, "Un cristal ramassé est compté")
partie.sauvegarder(heros)
partie.cristaux = {}
partie.charger()
oui(partie.cristaux.size() == avant + 1, "La sauvegarde le retient")
`);
