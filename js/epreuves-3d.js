"use strict";

// Épreuves des modules 1 à 4 du parcours 3D.
ajouterEpreuves(String.raw`
#### premiere-scene-3d
var camera = n("Camera3D")
oui(n("Cube").mesh is BoxMesh, "Le Cube a un BoxMesh")
oui(camera.global_position.distance_to(n("Cube").global_position) > 2.5, "La caméra est reculée d'au moins trois mètres")
oui(camera.is_position_in_frustum(n("Cube").global_position), "Elle voit le cube", "Tourne-la vers lui, et vérifie avec le bouton Aperçu.")
oui(n("Soleil").global_basis.z.y > 0.1, "Le soleil est penché vers le sol", "Mets une valeur négative dans Rotation > X.")
var avant = n("Cube").quaternion
await sec(0.5)
oui(n("Cube").quaternion.angle_to(avant) > 0.02, "Le cube tourne", "Appelle rotate_y(vitesse * delta) dans _process(delta).")

#### axes-3d
var marches = tous("MeshInstance3D").filter(func(m): return m.mesh is BoxMesh)
if not oui(marches.size() == 10, "L'escalier a dix marches", "J'en compte %s. Pense à add_child() dans la boucle." % marches.size()): return
oui(marches.all(func(m): return m.mesh.size.is_equal_approx(Vector3(2, 0.25, 0.5))), "Chaque marche fait 2 mètres sur 0,25 sur 0,5")
marches.sort_custom(func(a, b): return a.global_position.y < b.global_position.y)
var monte = true
var avance = true
for i in range(1, 10):
	var ecart = marches[i].global_position - marches[i - 1].global_position
	if not proche(ecart.y, 0.25): monte = false
	if not proche(Vector2(ecart.x, ecart.z).length(), 0.5, 0.15): avance = false
oui(monte, "Chaque marche monte de 0,25 mètre", "Multiplie 0.25 par le numéro de la marche.")
oui(avance, "Chaque marche avance de 0,5 mètre")

#### systeme-solaire
var pivot = n("PivotTerre")
var pivot_lune = n("PivotLune")
oui(["Soleil", "Terre", "Lune"].all(func(x): return n(x).mesh is SphereMesh), "Le Soleil, la Terre et la Lune sont des sphères")
oui(proche(n("Terre").position.length(), 5, 0.1), "La Terre est à 5 mètres de son pivot", "Elle est à %.1f mètres." % n("Terre").position.length())
oui(proche(n("Lune").position.length(), 1.5, 0.1), "La Lune est à 1,5 mètre du sien", "Elle est à %.1f mètres." % n("Lune").position.length())
var a = pivot.quaternion
var b = pivot_lune.quaternion
await sec(0.4)
var va = pivot.quaternion.angle_to(a)
var vb = pivot_lune.quaternion.angle_to(b)
oui(va > 0.01 and vb > 0.01, "Les deux pivots tournent")
oui(absf(va - vb) > 0.01, "Ils ont des vitesses différentes")
oui(tous("MeshInstance3D").size() >= 4, "Il y a une deuxième planète")

#### materiaux-3d
var matieres = dico(c)
oui(matieres.size() >= 5, "Cinq matières sont décrites dans un dictionnaire", "J'en compte %s." % matieres.size())
var boules = tous("MeshInstance3D")
if not oui(boules.size() == matieres.size() and boules.size() > 0, "Il y a une sphère par matière", "Je compte %s images." % boules.size()): return
var materiaux = boules.map(func(x): return x.get_active_material(0))
if not oui(materiaux.all(func(m): return m is StandardMaterial3D), "Chacune a un StandardMaterial3D"): return
oui(change(materiaux.map(func(m): return m.albedo_color)), "Les couleurs sont différentes")
oui(materiaux.any(func(m): return m.metallic > 0.6), "L'une d'elles est métallique", "Mets metallic à 1.")
oui(materiaux.any(func(m): return m.transparency != 0 and m.albedo_color.a < 1), "Le verre est transparent", "Règle transparency, et donne une couleur avec un alpha plus petit que 1.")
oui(materiaux.any(func(m): return m.emission_enabled), "Le néon émet de la lumière", "Active emission_enabled.")
oui(change(boules.map(func(x): return x.position)), "Les sphères sont alignées sans se chevaucher")

#### jour-nuit
noms: heure
var soleil = n("Soleil")
oui(soleil.shadow_enabled, "Les ombres du soleil sont activées")
c.heure = 12.0
await deux()
var midi = soleil.light_color
oui(-soleil.global_basis.z.y < -0.8 and soleil.visible and soleil.light_energy > 0.5, "À midi, le soleil brille et éclaire vers le bas", "À 12 h, sa rotation x doit valoir -90 degrés.")
c.heure = 6.6
await deux()
oui(soleil.light_color != midi, "Au lever, sa couleur est différente", "Utilise un Gradient et sample().")
oui(absf(soleil.global_basis.z.y) < 0.5, "Au lever, il est près de l'horizon")
c.heure = 1.0
await deux()
oui(not soleil.visible or soleil.light_energy < 0.05, "La nuit, il est éteint")
c.heure = 23.95
await sec(1.5)
oui(c.heure < 24 and c.heure < 12, "Après 24 h, la journée recommence", "Utilise fmod(heure, 24).")
var h = c.heure
await sec(0.3)
oui(c.heure > h, "L'heure avance toute seule")

#### ambiance-3d
var monde = t("WorldEnvironment")
if not oui(monde and monde.environment, "La scène a un WorldEnvironment avec une ressource Environment"): return
var air = monde.environment
oui(air.background_mode == Environment.BG_SKY and air.sky and air.sky.sky_material is ProceduralSkyMaterial, "Le fond est un ciel avec un ProceduralSkyMaterial", "Background > Mode sur Sky, puis Sky > Sky Material.")
oui(air.tonemap_mode == Environment.TONE_MAPPER_FILMIC, "Le Tonemap est réglé sur Filmic")
oui(air.glow_enabled, "Le Glow est activé")
oui(air.fog_enabled, "Le brouillard est activé")
var ambiances = fichiers.filter(func(f): return f.get_extension() == "tres" and load(f) is Environment)
oui(ambiances.size() >= 3, "Trois ambiances sont enregistrées dans des fichiers .tres", "J'en trouve %s. Clique sur la flèche à côté d'Environment, puis « Enregistrer sous »." % ambiances.size())

#### maison-csg
var maison = t("CSGCombiner3D")
if not oui(maison, "La scène a un CSGCombiner3D"): return
oui(maison.use_collision, "Use Collision est coché")
var formes = tous("CSGShape3D", maison)
var trous = formes.filter(func(f): return f.operation == CSGShape3D.OPERATION_SUBTRACTION)
oui(formes.size() - trous.size() >= 2, "Il y a des murs", "Ajoute une CSGBox3D dans le CSGCombiner3D.")
oui(trous.size() >= 4, "L'intérieur, la porte et deux fenêtres sont creusés", "Je compte %s formes en Subtraction, il en faut quatre." % trous.size())
oui(formes.any(func(f): return f is CSGPolygon3D), "Le toit est un CSGPolygon3D")
oui(tous("MeshInstance3D").any(func(m): return m.mesh is CapsuleMesh and m.mesh.height > 1.6 and m.mesh.height < 2), "Une capsule de 1,80 mètre sert de repère")

#### projet-diorama
noms: heure
note: la beauté de l'île, que tu juges mieux que moi.
var pivot = n("PivotCamera").quaternion
var ailes = n("Ailes").quaternion
await sec(0.5)
oui(n("Ailes").quaternion.angle_to(ailes) > 0.01, "Les ailes du moulin tournent")
oui(n("PivotCamera").quaternion.angle_to(pivot) > 0.005, "La caméra tourne autour de l'île")
oui(tous("MeshInstance3D", n("Ailes")).size() >= 3, "Le moulin a des ailes")
oui(tous("CSGShape3D", n("Maison")).size() >= 3, "La maison est construite en CSG")
oui(tous("MeshInstance3D").filter(func(m): return m.owner == null and not n("Ailes").is_ancestor_of(m)).size() >= 4, "Un escalier ou un ponton est fabriqué par le code")
c.heure = 12.0
await deux()
oui(not n("Lampe").visible and n("Soleil").visible, "À midi, la lampe est éteinte")
c.heure = 23.0
await deux()
oui(n("Lampe").visible, "La nuit, elle s'allume")
oui(n("WorldEnvironment").environment != null, "L'île a un environnement")

#### marcher-3d
await arene(c)
if not oui(c.is_on_floor(), "Le héros tombe et se pose sur le sol", "Ajoute get_gravity() * delta à velocity quand il n'est pas au sol."): return
var droite = await pousse(["ui_right"], c)
var avant = await pousse(["ui_up"], c)
var biais = await pousse(["ui_right", "ui_up"], c)
oui(droite.x > 0.3 and absf(droite.z) < 0.1, "La flèche droite le déplace vers +x")
oui(avant.z < -0.3 and absf(avant.x) < 0.1, "La flèche haut le déplace vers -z", "Le y de get_vector() va dans velocity.z.")
oui(proche(biais.length(), droite.length(), droite.length() * 0.15), "Il ne va pas plus vite en diagonale")
bloc(c.global_position + Vector3(1.2, 0, 0), Vector3(0.4, 4, 30))
var contre = await pousse(["ui_right", "ui_up"], c, 40)
oui(contre.z < -0.5 and contre.x < 1, "Il glisse le long d'un mur")

#### saut-3d
await arene(c)
if not oui(c.is_on_floor(), "Le héros se pose sur le sol"): return
var grand = await saute(c, 60)
if not oui(grand > 0.5, "Espace le fait sauter", "En 3D, y monte : la force de saut est positive."): return
var petit = await saute(c, 3)
oui(petit < grand * 0.8, "Un appui court donne un petit saut", "Saut long : %.1f m, saut court : %.1f m." % [grand, petit])
c.global_position.y += 1
await w(3)
await act("ui_accept")
oui(c.velocity.y > 1, "Il peut encore sauter juste après avoir quitté le sol")
await attend(func(): return c.is_on_floor(), 4)
c.global_position.y += 6
await sec(0.3)
await act("ui_accept")
oui(c.velocity.y < 0, "Plus tard, il ne peut plus sauter en l'air")
await attend(func(): return c.is_on_floor(), 4)
await w(3)
touche("ui_accept", true)
await sec(0.1)
var a = c.velocity.y
await w(5)
var montee = a - c.velocity.y
await attend(func(): return c.velocity.y < -1, 3)
a = c.velocity.y
await w(5)
touche("ui_accept", false)
oui(a - c.velocity.y > montee * 1.2, "La gravité est plus forte pendant la descente")

#### camera-orbite
var bras = n("Bras")
oui(mode_souris == Input.MOUSE_MODE_CAPTURED, "La souris est capturée au lancement", "Input.mouse_mode = Input.MOUSE_MODE_CAPTURED")
oui(proche(bras.spring_length, 4, 0.5), "Le bras mesure 4 mètres")
var y = c.rotation.y
await glisse(Vector2(100, 0))
oui(absf(c.rotation.y - y) > 0.01, "Un mouvement horizontal tourne le pivot")
var x = bras.rotation.x
await glisse(Vector2(0, 30))
oui(absf(bras.rotation.x - x) > 0.005, "Un mouvement vertical incline le bras")
await glisse(Vector2(0, 90000))
var bas = bras.rotation_degrees.x
await glisse(Vector2(0, -90000))
var haut = bras.rotation_degrees.x
oui(proche(minf(bas, haut), -70, 2) and proche(maxf(bas, haut), 30, 2), "L'angle reste entre -70 et 30 degrés", "Il va de %d à %d. Utilise clampf() avec deg_to_rad()." % [minf(bas, haut), maxf(bas, haut)])
await act("ui_cancel")
oui(mode_souris == Input.MOUSE_MODE_VISIBLE, "Échap libère la souris")

#### direction-camera
await arene(c)
var modele = n("Modele")
var pivot = n("Pivot")
pivot.rotation.y = 0
var avant = await pousse(["ui_up"], c, 30)
oui(avant.z < -0.3, "Avec la caméra de face, il avance vers -z")
var angle = modele.rotation.y
await w(20)
oui(absf(angle_difference(modele.rotation.y, angle)) < 0.05, "Il garde son dernier angle à l'arrêt", "Ne tourne le Modele que si la direction n'est pas nulle.")
pivot.rotation.y = PI / 2
avant = await pousse(["ui_up"], c, 30)
oui(avant.x < -0.3 and absf(avant.z) < 0.2, "Il avance dans la direction de la caméra", "Tourne la direction avec rotated(Vector3.UP, $Pivot.rotation.y).")
oui(absf(angle_difference(modele.rotation.y, PI / 2)) < 0.5, "Le Modele regarde où il va", "J'attends 90 degrés, je lis %d." % modele.rotation_degrees.y)
oui(c.rotation.length() < 0.01, "Le CharacterBody3D, lui, ne tourne pas")

#### premiere-personne
noms: oscillation
await arene(c)
var tete = n("Tete")
oui(tete.position.y > 0.5, "La tête est à hauteur des yeux")
var y = c.rotation.y
await glisse(Vector2(200, 0))
oui(absf(c.rotation.y - y) > 0.01, "La souris horizontale tourne le corps")
var x = tete.rotation.x
await glisse(Vector2(0, 60))
oui(absf(tete.rotation.x - x) > 0.005, "La souris verticale tourne la tête")
await glisse(Vector2(0, -90000))
oui(absf(tete.rotation.x) < 1.7, "La tête ne fait pas un tour complet", "Limite l'angle avec clampf().")
c.rotation.y = PI / 2
var avant = await pousse(["ui_up"], c, 30)
oui(avant.x < -0.3 and absf(avant.z) < 0.2, "Il avance là où il regarde", "Utilise transform.basis * Vector3(...).")
var camera = n("Camera3D")
c.oscillation = 0.1
touche("ui_up", true)
var hauteurs = await suivi(camera, "position:y", 1)
c.oscillation = 0.0
await w(5)
var fixes = await suivi(camera, "position:y", 0.5)
touche("ui_up", false)
oui(hauteurs.max() - hauteurs.min() > 0.02, "La caméra oscille quand il marche")
oui(fixes.max() - fixes.min() < 0.005, "oscillation = 0 coupe l'effet")

#### plateformes-3d
noms: trajet, duree, rotation_par_seconde
c.trajet = Vector3(0, 4, 0)
c.duree = 2.0
c.rotation_par_seconde = 0.0
var places = await suivi(c, "position", 4.5)
var hauteurs = places.map(func(p): return p.y)
oui(hauteurs.max() - hauteurs.min() > 3, "La plateforme parcourt son trajet", "Elle ne bouge que de %.1f mètres sur 4." % (hauteurs.max() - hauteurs.min()))
var pas_max = 0.0
for i in range(1, places.size()): pas_max = maxf(pas_max, places[i].distance_to(places[i - 1]))
oui(pas_max < 0.4, "Le mouvement est doux, sans saut")
var montees = false
var descentes = false
for i in range(1, places.size()):
	if hauteurs[i] > hauteurs[i - 1] + 0.001: montees = true
	if hauteurs[i] < hauteurs[i - 1] - 0.001: descentes = true
oui(montees and descentes, "Elle fait l'aller-retour")
c.rotation_par_seconde = 2.0
var q = c.quaternion
await sec(0.3)
oui(c.quaternion.angle_to(q) > 0.1, "Elle peut tourner sur elle-même")
oui(c.sync_to_physics, "Sync To Physics reste activé, pour entraîner le héros")

#### ombre-repere
var repere = n("Repere")
oui(repere.top_level, "Le repère est indépendant du héros", "$Repere.top_level = true")
c.global_position = Vector3(500, 3, 0)
await w(5)
oui(not repere.visible, "Au-dessus du vide, il est caché")
bloc(Vector3(500, -0.5, 0), Vector3(50, 1, 50))
await w(5)
if not oui(repere.visible, "Au-dessus du sol, il est visible"): return
oui(repere.global_position.distance_to(Vector3(500, 0, 0)) < 0.2, "Il est posé au point touché", "Il est en %s." % repere.global_position.snappedf(0.1))
var pres = repere.scale.x
c.global_position.y = 12
await w(5)
oui(repere.scale.x < pres, "Il rapetisse quand le héros monte")

#### projet-obstacles-3d
noms: heros.gd: vitesse, vitesse_course, force_saut
note: les trois sections du parcours et leur difficulté.
var heros = n("Heros")
var chrono = n("Chrono")
var debut = heros.global_position
await sec(0.4)
var repos = chrono.text
await sec(0.3)
oui(chrono.text == repos, "Le chronomètre attend le premier mouvement")
await act("ui_up", 10)
await sec(0.3)
oui(chrono.text != repos, "Il démarre quand on bouge")
heros.global_position = Vector3(debut.x, -500, debut.z)
await w(5)
oui(heros.global_position.distance_to(debut) < 5, "Une chute ramène au dernier point de contrôle")
await arene(heros)
if not oui(heros.is_on_floor(), "Le héros se pose sur le sol"): return
var marche = await pousse(["ui_right"], heros, 40)
var course = await pousse(["ui_right", "courir"], heros, 40)
oui(marche.length() > 1 and course.length() > marche.length() * 1.1, "Il marche, et court avec Maj")
oui(await saute(heros) > 0.5, "Il saute")
var angle = n("Pivot").rotation.y
await glisse(Vector2(200, 0))
oui(n("Pivot").rotation.y != angle, "La souris tourne la caméra")
oui(n("Repere").visible and absf(n("Repere").global_position.y - heros.global_position.y) < 1.5, "Le repère est au sol sous lui")
heros.global_position = n("Arrivee").global_position
heros.velocity = Vector3.ZERO
await w(8)
var final = chrono.text
await sec(0.4)
oui(chrono.text == final, "Le chronomètre s'arrête à l'arrivée")
oui(DirAccess.get_files_at("user://").size() > 0, "Le meilleur temps est enregistré")

#### caisses-3d
var caisses = tous("RigidBody3D")
if not oui(caisses.size() == 20, "Le mur a vingt caisses", "J'en compte %s : cinq colonnes sur quatre rangées." % caisses.size()): return
oui(caisses.all(func(x): return t("CollisionShape3D", x) and t("MeshInstance3D", x)), "Chaque caisse a une image et une forme")
await act("ui_accept")
var boules = tous("RigidBody3D").filter(func(x): return not x in caisses)
if not oui(boules.size() == 1, "Espace crée une boule"): return
oui(proche(boules[0].mass, 20, 0.5), "Elle pèse 20 kg", "Elle pèse %s kg." % boules[0].mass)
oui(boules[0].linear_velocity.z < -3, "Elle part vers le mur", "Multiplie l'impulsion par la masse.")
var places = caisses.map(func(x): return x.global_position)
await sec(2)
var bougees = 0
for i in 20:
	if caisses[i].global_position.distance_to(places[i]) > 0.3: bougees += 1
oui(bougees >= 1, "Elle bouscule les caisses", "%s caisses ont bougé." % bougees)

#### pousser-3d
await arene(c)
var caisse = n("Caisse")
var pousser_une = func(masse):
	caisse.mass = masse
	caisse.linear_velocity = Vector3.ZERO
	caisse.angular_velocity = Vector3.ZERO
	caisse.global_position = c.global_position + Vector3(1.3, -0.35, 0)
	caisse.rotation = Vector3.ZERO
	await w(5)
	var x = caisse.global_position.x
	touche("ui_right", true)
	await w(60)
	touche("ui_right", false)
	await w(5)
	return caisse.global_position.x - x
var legere = await pousser_une.call(5.0)
oui(legere > 0.5, "Le héros pousse une caisse de 5 kg", "Après move_and_slide(), applique apply_central_impulse() aux RigidBody3D touchés.")
caisse.global_position += Vector3(0, 0, 20)
await w(2)
c.global_position.z += 10
await w(5)
var lourde = await pousser_une.call(500.0)
oui(lourde < legere * 0.7, "Une caisse de 500 kg résiste", "Limite la force, sans la multiplier par la masse.")

#### collecte-3d
noms: signal ramasse
c.global_position += Vector3(800, 0, 0)
var image_cristal = n("Image", c)
var debut = image_cristal.transform
await sec(0.3)
oui(image_cristal.basis != debut.basis, "Le cristal tourne")
oui(image_cristal.position.y != debut.origin.y or c.position.y != 0.5, "Il flotte")
var place = c.global_position
await sec(0.3)
oui(c.global_position.distance_to(place) < 0.5, "Il attend le héros")
var recus = []
c.ramasse.connect(func(): recus.append(1))
var heros = bloc(place + Vector3(1.2, 0, 0), null, "heros")
heros.collision_layer = 0x7FFFFFFF
await w(12)
oui(not is_instance_valid(c) or c.global_position.x > place.x + 0.02, "Il s'approche du héros qui entre dans sa zone")
await sec(1.5)
oui(not is_instance_valid(c), "Il disparaît en l'atteignant")
oui(recus.size() == 1, "Il émet le signal ramasse une fois")

#### interagir-3d
noms: levier.gd: texte_aide(0), interagir(0)
if not action("interagir"): return
var levier = n("Levier")
var aide = n("Aide")
var camera = n("Camera3D")
camera.global_transform = Transform3D(Basis.IDENTITY, Vector3(900, 2, 0))
await w(5)
oui(not aide.visible, "Sans objet devant, l'aide est cachée")
levier.global_position = camera.global_position + Vector3(0, 0, -2)
await w(5)
oui(aide.visible and aide.text.contains(levier.texte_aide()), "Devant le levier, son texte d'aide s'affiche", "Vérifie avec has_method(\"interagir\").")
var avant = [levier.texte_aide(), n("Image", levier).transform, levier.transform]
await act("interagir")
oui(avant != [levier.texte_aide(), n("Image", levier).transform, levier.transform], "La touche « interagir » actionne le levier")
levier.global_position.x += 50
var objet = cobaye(camera.global_position + Vector3(0, 0, -2), "essai")
await w(5)
await act("interagir")
oui(aide.visible and objet.coups == 1, "Un tout autre objet marche aussi, sans changer le rayon", "Ne teste pas le type de l'objet : cherche seulement la méthode interagir().")
objet.global_position.z -= 30
await w(5)
oui(not aide.visible, "Au-delà de 3 mètres, il ne se passe rien")

#### porte-3d
noms: basculer(1)
var battant = n("Battant")
c.basculer(c.global_position + c.global_basis.z * 2)
await w(4)
c.basculer(c.global_position + c.global_basis.z * 2)
await sec(1.5)
var ouvert = battant.rotation_degrees.y
oui(proche(absf(ouvert), 90, 5), "La porte s'ouvre à 90 degrés, même si on rappelle pendant l'animation", "Elle est à %d degrés." % ouvert)
c.basculer(c.global_position + c.global_basis.z * 2)
await w(6)
oui(absf(battant.rotation_degrees.y) > 2, "Le mouvement est animé")
await sec(1.5)
oui(proche(battant.rotation_degrees.y, 0, 5), "Le deuxième appel la referme")
c.basculer(c.global_position - c.global_basis.z * 2)
await sec(1.5)
oui(proche(battant.rotation_degrees.y, -ouvert, 10), "De l'autre côté, elle s'ouvre dans l'autre sens", "Utilise le signe de dot().")

#### saisir-objet
if not action("interagir") or not action("tirer"): return
var caisse = n("Caisse")
var prise = n("Prise")
oui(proche(prise.position.z, -2, 0.3), "La Prise est à 2 mètres devant la caméra")
c.global_transform = Transform3D(Basis.IDENTITY, Vector3(900, 50, 0))
var devant = func():
	caisse.linear_velocity = Vector3.ZERO
	caisse.angular_velocity = Vector3.ZERO
	caisse.global_position = c.global_position + Vector3(0, 0, -2.4)
	await w(2)
await devant.call()
await act("interagir")
await sec(0.8)
if not oui(caisse.global_position.distance_to(prise.global_position) < 0.6, "« interagir » attrape la caisse, qui reste devant la caméra"): return
c.global_position.x += 1
await sec(0.8)
oui(caisse.global_position.distance_to(prise.global_position) < 0.6, "Elle suit la caméra")
await act("interagir")
await sec(0.5)
oui(caisse.global_position.y < prise.global_position.y - 0.5, "Un deuxième appui la lâche")
await devant.call()
await act("interagir")
await sec(0.4)
await act("tirer")
oui(caisse.linear_velocity.z < -4, "« tirer » la lance vers l'avant")
await sec(0.3)
await devant.call()
await act("interagir")
await sec(0.3)
caisse.global_position += Vector3(0, 0, -20)
await w(3)
caisse.linear_velocity = Vector3.ZERO
await sec(0.5)
oui(caisse.global_position.distance_to(prise.global_position) > 3, "Trop loin, l'objet est lâché")

#### explosion-3d
noms: exploser(3)
var base = Vector3(900, 100, 0)
var corps = []
for d in [1.5, 4.0, 30.0]:
	var x = bloc(base + Vector3(d, 0, 0), null, "", RigidBody3D)
	x.gravity_scale = 0
	corps.append(x)
await w(3)
c.exploser(base, 6.0, 15.0)
await w(3)
var v = corps.map(func(x): return x.linear_velocity)
oui(v[0].x > 0.5, "Un objet proche est projeté loin du centre", "Cherche les corps avec intersect_shape(), puis applique une impulsion.")
oui(v[0].length() > v[1].length() and v[1].length() > 0.05, "La force diminue avec la distance")
oui(v[2].length() < 0.01, "Hors du rayon, rien ne bouge")
oui(v[0].y > 0.1, "L'explosion soulève un peu les objets")

#### projet-enigmes
noms: porte.gd: mecanismes | levier.gd: actif, interagir(0) | plaque.gd: actif
note: les quatre salles et leur ordre.
var heros = n("Heros")
var caisse = n("Caisse")
var plaque = n("Plaque")
var levier = n("Levier")
caisse.global_position = plaque.global_position + Vector3(0, 0.6, 0)
caisse.linear_velocity = Vector3.ZERO
await sec(0.6)
oui(plaque.actif, "Une caisse enfonce la plaque")
caisse.global_position += Vector3(0, 0, 30)
await sec(0.5)
oui(not plaque.actif, "La plaque se relève quand on l'enlève")
var porte = scene("porte.tscn")
var attendus: Array[Node3D] = [levier, plaque]
porte.mecanismes = attendus
porte.position = Vector3(0, 0, 60)
c.add_child(porte)
await w(2)
var ferme = porte.global_position
if action("interagir"):
	heros.global_position = levier.global_position + Vector3(0, 0, 1.2)
	heros.velocity = Vector3.ZERO
	await w(5)
	await act("interagir")
	if not oui(levier.actif, "Le héros actionne le levier le plus proche"): levier.interagir()
await sec(1)
oui(porte.global_position.distance_to(ferme) < 0.1, "La porte reste fermée s'il manque un mécanisme")
caisse.global_position = plaque.global_position + Vector3(0, 0.6, 0)
caisse.linear_velocity = Vector3.ZERO
await sec(1.8)
oui(porte.global_position.distance_to(ferme) > 1, "Elle s'ouvre quand tous sont actifs", "Vérifie la liste avec mecanismes.all(...).")
var message = n("Message").text
var cristal = n("Cristal")
heros.global_position = cristal.global_position + Vector3(0, 0, 0.6)
heros.velocity = Vector3.ZERO
await sec(1.5)
oui(not is_instance_valid(cristal), "Le héros ramasse un cristal")
oui(n("Message").text != message, "Le compteur de cristaux se met à jour")
await arene(heros)
caisse.mass = 1
caisse.linear_velocity = Vector3.ZERO
caisse.global_position = heros.global_position + Vector3(1.3, 0, 0)
await w(20)
var x = caisse.global_position.x
await pousse(["ui_right"], heros, 60)
oui(caisse.global_position.x > x + 0.3, "Le héros pousse les caisses")

#### importer-modele
var modeles = fichiers.filter(func(f): return f.get_extension().to_lower() in ["glb", "gltf", "fbx"])
oui(modeles.size() > 0, "Un modèle 3D est dans le projet", "Dépose un fichier .glb dans le panneau Système de fichiers.")
if not oui(t("Skeleton3D"), "Il est placé dans la scène, avec son squelette", "Fais glisser le modèle dans la scène, puis enregistre."): return
var lecteur = t("AnimationPlayer")
if not oui(lecteur and lecteur.get_animation_list().size() > 0, "Il a des animations"): return
oui(Array(lecteur.get_animation_list()).any(func(a): return lecteur.get_animation(a).loop_mode != Animation.LOOP_NONE), "Au moins une animation tourne en boucle", "Dans les réglages d'import avancés, choisis l'animation, puis Loop Mode > Linear.")
var hauteur = 0.0
for m in tous("MeshInstance3D"): hauteur = maxf(hauteur, (m.global_transform * m.get_aabb()).size.y)
oui(hauteur > 1.2 and hauteur < 2.6, "Le personnage mesure environ 1,80 mètre", "Il mesure %.2f mètre(s). Change l'échelle à l'import." % hauteur)

#### jouer-animations-3d
note: l'accord entre speed_scale et les pieds, à régler à l'œil.
var lecteur = n("AnimationPlayer")
for nom in lecteur.get_animation_library_list(): lecteur.remove_animation_library(nom)
var liste = AnimationLibrary.new()
for nom in ["repos", "marche", "course", "saut"]:
	var a = Animation.new()
	a.loop_mode = Animation.LOOP_LINEAR
	liste.add_animation(nom, a)
lecteur.add_animation_library("", liste)
await arene(c)
await w(5)
oui(lecteur.current_animation == "repos", "À l'arrêt : repos", "C'est « %s » qui joue." % lecteur.current_animation)
touche("ui_up", true)
await w(15)
oui(lecteur.current_animation in ["marche", "course"], "En mouvement : marche ou course")
touche("ui_up", false)
await w(20)
touche("ui_accept", true)
await w(6)
touche("ui_accept", false)
oui(lecteur.current_animation == "saut", "En l'air : saut")
await attend(func(): return c.is_on_floor(), 3)
await w(5)
liste.remove_animation("saut")
await act("ui_accept")
await w(3)
oui(lecteur.current_animation == "repos", "Une animation manquante est remplacée par repos", "Vérifie avec has_animation().")

#### arbre-animation
note: le mouvement des jambes pendant l'attaque.
var arbre = t("AnimationTree")
if not oui(arbre, "La scène a un AnimationTree"): return
oui(arbre.anim_player and arbre.get_node_or_null(arbre.anim_player) is AnimationPlayer, "Il est relié à un AnimationPlayer", "Remplis la propriété Anim Player.")
if not oui(arbre.tree_root is AnimationNodeBlendTree, "Sa racine est un AnimationNodeBlendTree"): return
var noeuds = []
for p in arbre.tree_root.get_property_list():
	if arbre.tree_root.get(p.name) is AnimationNode: noeuds.append(arbre.tree_root.get(p.name))
var espaces = noeuds.filter(func(x): return x is AnimationNodeBlendSpace1D)
oui(espaces.any(func(x): return x.get_blend_point_count() >= 3), "Un BlendSpace1D contient repos, marche et course")
var coups = noeuds.filter(func(x): return x is AnimationNodeOneShot)
if oui(coups.size() > 0, "Un nœud OneShot joue l'attaque"):
	oui(coups[0].filter_enabled, "Son filtre est activé, pour ne bouger que le haut du corps", "Clique sur « Modifier les filtres » du OneShot.")

#### animation-procedurale
var modele = n("Modele")
await arene(c)
await sec(0.6)
oui(proche(modele.scale, Vector3.ONE, 0.08), "À l'arrêt, le modèle a sa taille normale")
touche("ui_accept", true)
await w(6)
touche("ui_accept", false)
oui(modele.scale.y > 1.03, "Il s'étire en sautant", "Étire scale.y selon la vitesse verticale.")
oui(modele.scale.x < 0.99, "Il s'affine en même temps", "Largeur = 1 / sqrt(etirement).")
await attend(func(): return c.is_on_floor(), 3)
var tailles = await suivi(modele, "scale:y", 0.3)
oui(tailles.min() < 0.97, "Il s'écrase à l'atterrissage")
await sec(0.8)
oui(proche(modele.scale.y, 1, 0.08), "Puis il reprend sa forme")
touche("ui_up", true)
await w(25)
oui(absf(modele.rotation.x) > 0.02, "Il se penche en avançant")
touche("ui_up", false)

#### particules-3d
var poussiere = n("Poussiere")
await deux()
oui(not poussiere.emitting, "Sans bouger, il n'y a pas de poussière")
touche("ui_up", true)
await deux()
await deux()
oui(poussiere.emitting, "La poussière sort quand on avance")
touche("ui_up", false)
await deux()
var e = scene("etincelles.tscn")
s.add_child(e)
await deux()
oui(e.one_shot, "Les étincelles sont en mode One Shot")
await sec(e.lifetime + 1.5)
oui(not is_instance_valid(e), "Elles se suppriment toutes seules", "finished.connect(queue_free)")
await act("ui_accept")
oui(nes_de("etincelles.tscn").size() > 0, "Espace crée des étincelles")

#### sons-3d
noms: sons, longueur_de_pas
note: la cascade, à retrouver les yeux fermés.
var son = AudioStreamWAV.new()
son.data = PackedByteArray([0, 0, 0, 0, 0, 0, 0, 0])
var liste: Array[AudioStream] = [son]
c.sons = liste
c.longueur_de_pas = 2.0
await arene(c)
var pas = n("Pas")
await w(10)
var immobile = await suivi(pas, "pitch_scale", 0.5)
oui(not change(immobile), "À l'arrêt, aucun pas")
touche("ui_up", true)
await w(5)
var z = c.global_position.z
var hauteurs = await suivi(pas, "pitch_scale", 2)
var metres = absf(c.global_position.z - z)
touche("ui_up", false)
var pas_faits = 0
for i in range(1, hauteurs.size()):
	if hauteurs[i] != hauteurs[i - 1]: pas_faits += 1
oui(pas_faits > 1, "Des pas se font entendre en marchant, avec une hauteur qui varie", "Change pitch_scale à chaque pas avec randf_range().")
oui(absf(pas_faits - metres / 2) <= 1.5, "Il y a un pas tous les 2 mètres", "%s pas en %.1f mètres. Additionne la distance parcourue, pas le temps." % [pas_faits, metres])

#### eau-shader
noms: hauteur_en(2)
if not oui(c.mesh is PlaneMesh, "L'eau est un PlaneMesh"): return
oui(proche(c.mesh.size, Vector2(20, 20), 0.5) and c.mesh.subdivide_width >= 60 and c.mesh.subdivide_depth >= 60, "Il mesure 20 mètres, avec 64 subdivisions")
var materiau = c.get_active_material(0)
if not oui(materiau is ShaderMaterial and materiau.shader, "Il utilise ton shader", "Charge eau.gdshader dans un ShaderMaterial."): return
var texte_shader = code("eau.gdshader")
oui(texte_shader.contains("VERTEX.y") and texte_shader.contains("sin("), "vertex() élève les points avec des sinusoïdes")
oui(texte_shader.contains("varying") and texte_shader.contains("mix("), "fragment() mélange deux couleurs selon la hauteur", "Passe la hauteur de vertex() à fragment() avec un varying.")
oui(texte_shader.contains("ROUGHNESS") and texte_shader.contains("ALPHA"), "L'eau brille et est un peu transparente")
var a = c.hauteur_en(0, 0)
oui(change([a, c.hauteur_en(1, 0), c.hauteur_en(0, 1), c.hauteur_en(3, 2)]), "hauteur_en() change selon la position")
await sec(0.5)
oui(not proche(c.hauteur_en(0, 0), a, 0.0001), "Elle change avec le temps")

#### projet-heros-anime
noms: eau.gd: hauteur_en(2)
note: les modèles, les sons et l'ambiance de ta vallée.
var bouchon = n("Bouchon")
var eau = n("Eau")
var hauteurs = await suivi(bouchon, "position:y", 1)
oui(hauteurs.max() - hauteurs.min() > 0.01, "Le bouchon monte et descend avec les vagues")
await deux()
oui(absf(bouchon.position.y - eau.hauteur_en(bouchon.position.x - eau.position.x, bouchon.position.z - eau.position.z)) < 0.1, "Il est exactement à la hauteur de l'eau")
var heros = n("Heros")
await arene(heros)
if not oui(heros.is_on_floor(), "Le héros se pose sur le sol"): return
var modele = n("Modele")
await sec(0.5)
var normal = modele.scale.y
touche("ui_accept", true)
await w(6)
touche("ui_accept", false)
oui(modele.scale.y > normal + 0.02, "Il s'étire pendant le saut")
await attend(func(): return heros.is_on_floor(), 3)
await sec(0.5)
oui(not n("Poussiere").emitting, "À l'arrêt, il ne fait pas de poussière")
touche("ui_up", true)
touche("courir", true)
await sec(0.6)
oui(n("Poussiere").emitting, "En courant, il en soulève")
touche("ui_up", false)
touche("courir", false)
`);
