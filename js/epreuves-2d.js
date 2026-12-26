"use strict";

// Épreuves des modules 1 à 6 du parcours 2D.
ajouterEpreuves(String.raw`
#### premier-projet
var image = t("Sprite2D")
if oui(image, "La scène contient un Sprite2D", "Clique sur le + du panneau Scène, cherche Sprite2D, puis enregistre."):
	oui(image.texture, "Le Sprite2D a une image", "Fais glisser icon.svg sur la propriété Texture de l'inspecteur.")
	oui(image.global_position.x > 60 and image.global_position.y > 60, "L'image est placée dans le cadre bleu", "Elle est collée au coin en haut à gauche. Déplace-la avec la souris vers le milieu du cadre.")

#### premier-script
oui(not lignes().is_empty(), "Un message s'affiche dans la Sortie quand la scène démarre", "Écris une ligne print(\"...\") dans la fonction _ready(), décalée d'une tabulation.")

#### inspecteur
var images = tous("Sprite2D")
if not oui(images.size() >= 3, "La scène contient trois Sprite2D", "J'en trouve %s." % images.size()): return
oui(images.all(func(i): return i.texture and i.texture == images[0].texture), "Ils ont tous la même texture", "Donne icon.svg à la propriété Texture de chacun.")
oui(images.any(func(i): return i.scale.x > 1.5 and i.scale.y > 1.5), "L'un d'eux est deux fois plus grand", "Mets 2 et 2 dans Transform > Scale.")
oui(images.any(func(i): return absf(absf(i.rotation_degrees) - 45) < 6), "L'un d'eux est penché de 45 degrés", "Mets 45 dans Transform > Rotation.")
oui(images.any(func(i): return i.modulate != Color.WHITE or i.self_modulate != Color.WHITE), "L'un d'eux a changé de couleur", "Choisis une couleur dans Visibility > Modulate.")
oui(images.all(func(i): return not str(i.name).begins_with("Sprite2D")), "Chaque nœud a un nom clair", "Double-clique sur un nœud pour le renommer.")

#### parent-enfant
var perso = n("Personnage")
if not oui(perso, "Le nœud « Personnage » existe"): return
var corps = perso.get_node_or_null("Corps")
var chapeau = perso.get_node_or_null("Chapeau")
if not oui(corps and chapeau, "« Corps » et « Chapeau » sont les enfants de Personnage", "Fais-les glisser sur Personnage dans le panneau Scène."): return
oui(chapeau.scale.x < corps.scale.x, "Le chapeau est plus petit que le corps", "Réduis sa propriété Transform > Scale, par exemple à 0.5.")
oui(chapeau.position.y < corps.position.y, "Le chapeau est au-dessus du corps", "En 2D, y descend : une position y négative place le chapeau plus haut.")
oui(corps.texture and chapeau.texture, "Les deux ont une image", "Donne-leur icon.svg comme texture.")

#### acceder-noeud
var perso = n("Personnage")
var chapeau = n("Chapeau")
oui(perso.position != origine(perso, "position"), "Le script déplace Personnage au démarrage", "Dans _ready() : $Personnage.position = Vector2(400, 300)")
oui(chapeau.modulate != origine(chapeau, "modulate"), "Le script change la couleur du chapeau", "Le chemin part du nœud qui porte le script : $Personnage/Chapeau")

#### projet-decor
var heros = n("Heros")
var ami = n("Ami")
oui(heros.position != origine(heros, "position") and ami.position != origine(ami, "position"), "Le script place les deux personnages", "Change leur position dans _ready().")
oui(heros.position.distance_to(ami.position) > 60, "Les deux personnages ne sont pas l'un sur l'autre")
oui(ami.scale != heros.scale, "L'ami n'a pas la même taille que le héros", "Change Transform > Scale de l'Ami dans l'inspecteur.")
var a = n("Heros/Chapeau").modulate
var b = n("Ami/Chapeau").modulate
oui(a != b and a != Color.WHITE and b != Color.WHITE, "Chaque chapeau a sa propre couleur", "Utilise modulate sur $Heros/Chapeau et sur $Ami/Chapeau.")
oui(absf(ami.rotation) > 0.02, "L'ami est un peu penché", "Donne-lui une valeur de rotation_degrees, par exemple 10.")
oui(not lignes().is_empty(), "Une phrase de présentation s'affiche dans la Sortie")

#### variables
noms: nom, vie, vitesse
oui(exporte(c, "nom") and exporte(c, "vie") and exporte(c, "vitesse"), "Les trois variables se règlent dans l'inspecteur", "Ajoute @export devant chacune.")
oui(dit(c.nom) and dit(c.vie), "La phrase contient le nom et la vie", "Ajoute les deux variables dans ton print().")
efface()
autre({"nom": "Zoulou", "vie": 77})
await w(2)
oui(dit("77") and dit("Zoulou"), "La phrase change quand on change les variables", "Utilise les variables dans le print(), et non des valeurs écrites à la main.")

#### fonctions
noms: vie, prendre_degats(1)
efface()
c.vie = 10
c.prendre_degats(4)
oui(c.vie == 6, "4 dégâts font passer la vie de 10 à 6", "Après l'appel, la vie vaut %s." % c.vie)
oui(dit("6"), "La vie restante s'affiche")
efface()
c.prendre_degats(50)
oui(c.vie == 0, "La vie ne descend jamais sous zéro", "Après 50 dégâts, elle vaut %s. Pense à max(…, 0)." % c.vie)
oui(dit("perdu"), "« Perdu ! » s'affiche quand la vie vaut zéro")

#### retour
noms: prix_total(2)
oui(c.prix_total(4, 3) == 12, "3 objets à 4 pièces coûtent 12", "La fonction renvoie %s. Vérifie qu'elle utilise return." % str(c.prix_total(4, 3)))
oui(c.prix_total(5, 9) == 45, "9 objets n'ont pas de réduction")
oui(c.prix_total(4, 10) == 35, "10 objets à 4 pièces coûtent 35", "La fonction renvoie %s. La réduction commence à 10 compris : utilise >= 10." % str(c.prix_total(4, 10)))
oui(c.prix_total(3, 12) == 31, "La réduction reste de 5 pièces au total, même pour 12 objets")
oui(lignes().size() >= 2, "Les deux résultats s'affichent dans la Sortie")

#### hasard
var bons = 0
var totaux = {}
for i in 12:
	efface()
	autre()
	await w(1)
	var l = lignes()
	if i == 0 and not oui(l.size() >= 2, "Chaque lancer s'affiche, puis le nombre d'essais"): return
	if l.size() >= 2 and 6 in nb(l[-2]) and (l.size() - 1) in nb(l[-1]): bons += 1
	totaux[l.size()] = true
oui(bons == 12, "Le jeu s'arrête au premier 6 et compte juste les essais", "Affiche une ligne par lancer, puis une seule ligne avec le total. Augmente essais une fois par tour.")
oui(totaux.size() > 1, "Le résultat change d'une partie à l'autre", "Utilise randi_range(1, 6) à l'intérieur de la boucle.")

#### listes
oui(dit("pée") and dit("potion") and dit("cl"), "L'épée, la potion et la clé s'affichent", "Parcours le tableau avec for objet in inventaire.")
var l = lignes()
oui(l.size() >= 5, "Il y a une ligne par objet, puis le total", "Je vois %s lignes, il en faut au moins cinq." % l.size())
oui(not l.is_empty() and 4 in nb(l[-1]), "La dernière ligne donne le total : 4", "Ajoute un quatrième objet avec append(), puis affiche la taille avec size().")

#### dictionnaires
noms: or_possede, acheter(1)
var prix = dico(c)
if not oui(prix.size() >= 3, "Un dictionnaire contient au moins trois objets et leur prix", "Déclare-le en haut du script, en dehors des fonctions."): return
var objet = prix.keys()[0]
var cout = prix[objet]
c.or_possede = cout + 3
efface()
c.acheter(objet)
oui(c.or_possede == 3, "Acheter un objet retire son prix", "Avec %s pièces, « %s » coûte %s : il devrait rester 3, et il reste %s." % [cout + 3, objet, cout, c.or_possede])
oui(3 in nb(sortie()), "L'or restant s'affiche après l'achat")
c.or_possede = cout - 1
c.acheter(objet)
oui(c.or_possede == cout - 1, "Un objet trop cher est refusé", "Compare le prix et or_possede avant de retirer l'argent.")
c.acheter("objet inconnu")
oui(c.or_possede == cout - 1, "Un objet inconnu est refusé", "Vérifie d'abord avec has().")

#### projet-combat
noms: vie_heros, vie_monstre, tirer_degats(1)
oui(exporte(c, "vie_heros") and exporte(c, "vie_monstre"), "Les deux vies se règlent dans l'inspecteur", "Ajoute @export devant vie_heros et vie_monstre.")
oui(mini(c.vie_heros, c.vie_monstre) <= 0 and maxi(c.vie_heros, c.vie_monstre) > 0, "Le combat continue jusqu'à ce qu'un seul tienne debout", "À la fin, le héros a %s de vie et le monstre %s." % [c.vie_heros, c.vie_monstre])
oui(lignes().size() >= 4, "Chaque attaque s'affiche, puis le vainqueur")
var armes = dico(c)
if oui(armes.size() >= 3, "Les armes et leurs dégâts sont dans un dictionnaire"):
	var arme = armes.keys()[0]
	var tirages = range(40).map(func(_i): return c.tirer_degats(arme))
	oui(tirages.min() >= armes[arme] and change(tirages), "tirer_degats() renvoie les dégâts de l'arme, plus un bonus au hasard", "Pour « %s », j'attends au moins %s, avec des résultats variés." % [arme, armes[arme]])
var perdant = n("Heros") if c.vie_heros <= 0 else n("Monstre")
oui(absf(perdant.rotation) > 0.5 and perdant.modulate != Color.WHITE, "Le perdant est grisé et couché", "Change modulate et rotation_degrees de $%s à la fin du combat." % perdant.name)

#### rotation
noms: vitesse
c.vitesse = 3.0
await deux()
var debut = c.rotation
var instant = horloge
await sec(0.5)
var tour_fait = c.rotation - debut
if oui(absf(tour_fait) > 0.01, "L'image tourne toute seule", "Augmente rotation dans _process(delta)."):
	oui(proche(tour_fait, 3.0 * (horloge - instant), 0.3), "Elle tourne de vitesse radians par seconde", "Multiplie vitesse par delta : rotation += vitesse * delta")
	c.vitesse = -3.0
	debut = c.rotation
	await sec(0.3)
	oui(c.rotation < debut, "Une vitesse négative la fait tourner dans l'autre sens")

#### deplacement
c.global_position = Vector2(50000, 50000)
await deux()
var droite = await pousse(["ui_right"], c)
var haut = await pousse(["ui_up"], c)
if not oui(droite.x > 10 and absf(droite.y) < 3, "La flèche droite déplace le personnage vers la droite", "Vérifie l'ordre de Input.get_vector() : gauche, droite, haut, bas. Puis appelle move_and_slide()."): return
oui(haut.y < -10 and absf(haut.x) < 3, "La flèche haut le déplace vers le haut")
var diagonale = await pousse(["ui_right", "ui_down"], c)
oui(proche(diagonale.length(), droite.length(), droite.length() * 0.1), "La vitesse est la même en diagonale", "Input.get_vector() donne déjà une direction de longueur 1. Multiplie-la par la vitesse.")
var repos = await pousse([], c)
oui(repos.length() < 2, "Sans touche, il s'arrête")

#### sprint
noms: vitesse, vitesse_course, vitesse_actuelle(0)
if not action("courir"): return
c.global_position = Vector2(50000, 50000)
var marche = await pousse(["ui_right"], c)
var course = await pousse(["ui_right", "courir"], c)
oui(marche.x > 10, "Le personnage avance avec la flèche droite")
oui(proche(c.vitesse_actuelle(), c.vitesse), "Sans Maj, vitesse_actuelle() renvoie vitesse")
touche("courir", true)
await deux()
oui(proche(c.vitesse_actuelle(), c.vitesse_course), "Avec Maj, elle renvoie vitesse_course")
touche("courir", false)
oui(course.x > marche.x * 1.1, "Il va plus vite quand on tient Maj", "Utilise vitesse_actuelle() dans le calcul de velocity, et donne une plus grande valeur à vitesse_course.")

#### limites
var ecran = c.get_viewport_rect().size
c.position = ecran / 2
var trajet = await pousse(["ui_right"], c, 10)
oui(trajet.x > 5, "Le personnage se déplace au clavier")
c.position = ecran + Vector2(900, 900)
await w(3)
var fin_ecran = c.position
c.position = Vector2(-900, -900)
await w(3)
var debut_ecran = c.position
oui(fin_ecran.x <= ecran.x and debut_ecran.x >= 0, "Il ne sort pas à gauche ni à droite", "Utilise clamp() sur position.x après move_and_slide().")
oui(fin_ecran.y <= ecran.y and debut_ecran.y >= 0, "Il ne sort pas en haut ni en bas", "Utilise clamp() sur position.y.")
oui(debut_ecran.x > 1 and fin_ecran.x < ecran.x - 1, "Une marge empêche l'image d'être coupée", "Limite entre marge et largeur - marge.")

#### souris
if n("Viseur"): c = n("Viseur")
c.global_position = Vector2(200, 200)
var justes = 0
for place in [Vector2(300, 100), Vector2(60, 90), Vector2(120, 320)]:
	await souris(place)
	var vers = c.get_global_mouse_position() - c.global_position
	if absf(c.global_transform.x.angle_to(vers)) < 0.05: justes += 1
oui(justes == 3, "Le viseur se tourne toujours vers la souris", "Appelle look_at(get_global_mouse_position()) dans _process().")

#### projet-etoiles
noms: temps_restant, score
var joueur = n("Joueur")
var etoile = n("Etoile")
var ecran = c.get_viewport_rect().size
c.temps_restant = 60
etoile.position = Vector2(60, 60)
joueur.position = Vector2(ecran.x / 2, ecran.y - 80)
var marche = await pousse(["ui_right"], joueur, 8)
joueur.position.x = ecran.x / 2
var course = await pousse(["ui_right", "courir"], joueur, 8)
oui(marche.x > 5, "Le joueur se déplace avec les flèches")
oui(course.x > marche.x * 1.1, "Il court avec Maj")
joueur.position = Vector2(-900, 300)
await w(3)
oui(joueur.position.x >= 0, "Il ne sort pas de l'écran")
joueur.position = ecran / 2
await souris(Vector2(20, ecran.y - 30))
var viseur = n("Viseur")
oui(absf(viseur.global_transform.x.angle_to(viseur.get_global_mouse_position() - viseur.global_position)) < 0.1, "Le viseur suit la souris")
var angle = etoile.rotation
await w(10)
oui(etoile.rotation != angle, "L'étoile tourne sur elle-même")
var avant = c.score
efface()
etoile.position = joueur.position
await deux()
oui(c.score > avant, "Toucher l'étoile augmente le score", "Mesure la distance avec distance_to() dans _process().")
oui(etoile.position.distance_to(joueur.position) > 1, "Une nouvelle étoile apparaît ailleurs")
oui(nb(sortie()).has(int(c.score)), "Le score s'affiche")
var places = {}
for i in 6:
	joueur.position = etoile.position
	await deux()
	places[etoile.position] = true
oui(places.size() > 3, "Les étoiles apparaissent à des endroits au hasard")
var temps = c.temps_restant
await sec(0.5)
oui(proche(temps - c.temps_restant, 0.5, 0.15), "Le compte à rebours descend d'une seconde par seconde", "Retire delta à temps_restant dans _process(delta).")
efface()
c.temps_restant = 0.05
await sec(0.3)
oui(nb(sortie()).has(int(c.score)), "Le score final s'affiche quand le temps est écoulé")

#### gravite
var y = c.global_position.y
await arene(c, Vector2(50000, -100))
oui(c.velocity.y >= 0 and c.global_position.y > y - 95, "Le personnage tombe", "Ajoute get_gravity() * delta à velocity, puis appelle move_and_slide().")
oui(c.is_on_floor(), "Il se pose sur le sol et y reste", "Vérifie que le personnage et le sol ont chacun un CollisionShape2D avec une forme.")
oui(t("StaticBody2D"), "Ton niveau contient un sol, un StaticBody2D")

#### saut
noms: vitesse, force_saut
await arene(c)
if not oui(c.is_on_floor(), "Le personnage tombe et se pose sur le sol"): return
oui(c.force_saut < 0, "force_saut est négative", "En 2D, y descend : pour monter, il faut une valeur négative.")
var sol = c.global_position.y
touche("ui_accept", true)
var hauteurs = await suivi(c, "global_position:y", 0.3)
touche("ui_accept", false)
oui(hauteurs.min() < sol - 15, "Espace le fait sauter", "Quand is_action_just_pressed(\"ui_accept\") est vrai, règle velocity.y sur force_saut.")
await sec(0.05)
var vitesse_y = c.velocity.y
await act("ui_accept")
oui(c.velocity.y > vitesse_y, "Il ne peut pas sauter en l'air", "Ajoute and is_on_floor() à ta condition.")
await attend(func(): return c.is_on_floor(), 4)
var droite = await pousse(["ui_right"], c)
var gauche = await pousse(["ui_left"], c)
oui(droite.x > 10 and gauche.x < -10, "Il court à droite et à gauche")

#### orienter
await arene(c)
var image = t("Sprite2D", c)
if not oui(image, "Le personnage a un Sprite2D"): return
var trajet = await pousse(["ui_left"], c, 10)
oui(trajet.x < -5, "Le personnage court vers la gauche")
oui(image.flip_h, "Vers la gauche, l'image est retournée", "Règle flip_h avec velocity.x < 0.")
await w(20)
oui(image.flip_h, "À l'arrêt, il garde son sens", "Ne change flip_h que si velocity.x est différente de 0.")
await pousse(["ui_right"], c, 10)
oui(not image.flip_h, "Vers la droite, l'image reprend son sens")

#### camera
var cam = t("Camera2D")
if not oui(cam, "La scène contient une Camera2D"): return
oui(cam.get_parent() is CharacterBody2D, "La caméra est l'enfant du personnage", "Fais-la glisser sur ton CharacterBody2D pour qu'elle le suive.")
oui(cam.position_smoothing_enabled, "Position Smoothing est activé", "Coche Position Smoothing > Enabled dans l'inspecteur de la caméra.")
oui(cam.limit_left > -100000, "Une limite arrête la caméra à gauche", "Règle Limit > Left, par exemple à 0.")

#### plateforme-mobile
rapide()
var places = await suivi(c, "position", 12)
var ecart = 0.0
for p in places: ecart = maxf(ecart, p.distance_to(places[0]))
if not oui(ecart > 20, "La plateforme se déplace", "Change position dans _physics_process(), et augmente temps avec delta."): return
var retour = 1e9
var partie = false
for p in places:
	if p.distance_to(places[0]) > ecart * 0.7: partie = true
	if partie: retour = minf(retour, p.distance_to(places[0]))
oui(retour < ecart * 0.3, "Elle revient sur ses pas", "Calcule position à partir du départ, avec depart + trajet * sin(...).")

#### chute
noms: limite_chute
var debut = origine(c, "position")
c.position = Vector2(debut.x + 300, c.limite_chute + 80)
c.velocity = Vector2(0, 900)
await w(2)
oui(c.position.distance_to(debut) < 80, "Après une chute, le personnage revient au départ", "Compare position.y et limite_chute après move_and_slide().")
oui(c.velocity.y < 300, "Sa vitesse revient à zéro", "Sinon, il retombe aussitôt à toute vitesse : velocity = Vector2.ZERO")
oui(exporte(c, "limite_chute"), "limite_chute se règle dans l'inspecteur", "Ajoute @export.")

#### projet-tour
noms: joueur.gd: vies, limite_chute | tour.gd: nom_du_palier(1)
oui(tous("StaticBody2D").size() >= 9, "La tour a un sol et au moins huit plateformes fixes", "Je compte %s StaticBody2D." % tous("StaticBody2D").size())
oui(tous("AnimatableBody2D").size() >= 2, "Elle a deux plateformes mobiles", "Duplique PlateformeMobile avec Ctrl+D.")
var joueur = n("Joueur")
var debut = origine(joueur, "position")
var mobile = n("PlateformeMobile")
var place = mobile.position
await w(20)
oui(mobile.position != place, "Les plateformes mobiles bougent")
await arene(joueur, Vector2(0, -3000))
if not oui(joueur.is_on_floor(), "Le joueur tombe et se pose"): return
var gauche = await pousse(["ui_left"], joueur, 8)
var course = await pousse(["ui_right", "courir"], joueur, 8)
oui(course.x > absf(gauche.x) * 1.1, "Il court plus vite avec Maj")
var sol = joueur.global_position.y
touche("ui_accept", true)
var hauteurs = await suivi(joueur, "global_position:y", 0.3)
touche("ui_accept", false)
oui(hauteurs.min() < sol - 15, "Il saute avec Espace")
joueur.position.x = -90000
await w(2)
oui(joueur.position.x > -80000, "Une limite l'arrête à gauche", "Utilise clamp() sur position.x.")
efface()
var vies = joueur.vies
joueur.position = Vector2(debut.x, joueur.limite_chute + 100)
await w(3)
oui(joueur.vies == vies - 1, "Une chute retire une vie", "Il avait %s vies, il en a %s." % [vies, joueur.vies])
oui(joueur.position.distance_to(debut) < 80, "Il revient au départ")
oui(not lignes().is_empty(), "Un message d'encouragement s'affiche")
oui(c.nom_du_palier(0) is String and c.nom_du_palier(0) != c.nom_du_palier(100000), "nom_du_palier() renvoie un nom différent selon la hauteur")
efface()
n("Etoile").global_position = joueur.global_position
await deux()
oui(not lignes().is_empty(), "La victoire est annoncée près de l'étoile")

#### piece
var place = c.global_position
bloc(place)
await w(5)
if not oui(is_instance_valid(c) and not c.is_queued_for_deletion(), "Un objet qui n'est pas le joueur ne ramasse pas la pièce", "Vérifie avec corps.is_in_group(\"joueur\")."): return
bloc(place, null, "joueur")
await w(5)
oui(not is_instance_valid(c), "La pièce disparaît quand le joueur la touche", "Connecte body_entered dans _ready(), et vérifie que la pièce a un CollisionShape2D avec une forme. Le groupe s'écrit « joueur ».")

#### score
noms: ajouter_point(0)
if not oui(c.is_in_group("score"), "Le Label est dans le groupe « score »", "Onglet Nœud > Groupes, à côté de l'inspecteur."): return
get_tree().call_group("score", "ajouter_point")
await deux()
oui(1 in nb(c.text), "Le texte affiche 1 après une pièce", "Il affiche « %s »." % c.text)
get_tree().call_group("score", "ajouter_point")
get_tree().call_group("score", "ajouter_point")
await deux()
oui(3 in nb(c.text), "Il affiche 3 après trois pièces", "Mets text à jour dans ajouter_point(), avec str(total).")

#### minuteur
noms: secondes
var minuteur = t("Timer")
if not oui(minuteur, "La scène contient un Timer"): return
oui(relie(minuteur, "timeout"), "Le signal timeout est connecté", "Dans _ready() : $Timer.timeout.connect(...)")
rapide()
await sec(8)
if not oui(dit("collage"), "Le décompte finit par « Décollage ! »", "Vérifie que Autostart est coché et que Wait Time vaut 1."): return
var nombres = nb(sortie())
oui(4 in nombres and 3 in nombres and 2 in nombres and 1 in nombres, "Il affiche 4, 3, 2, 1 avant")
oui(sortie().to_lower().count("collage") == 1 and minuteur.is_stopped(), "Le Timer s'arrête à zéro", "Appelle $Timer.stop().")

#### bouton
var bouton = t("Button")
var label = t("Label")
if not oui(bouton and label, "La scène contient un Button et un Label"): return
oui(bouton.text != "", "Le bouton a un texte")
if not oui(relie(bouton, "pressed"), "Le signal pressed est connecté", "Dans _ready() : $Button.pressed.connect(...)"): return
bouton.pressed.emit()
await deux()
oui(1 in nb(label.text), "Après un clic, le Label affiche 1", "Il affiche « %s »." % label.text)
bouton.pressed.emit()
bouton.pressed.emit()
await deux()
oui(3 in nb(label.text), "Après trois clics, il affiche 3")

#### signal-perso
noms: joueur.gd: vies, perdre_vie(0), signal vie_changee
var joueur = n("Joueur")
var label = n("Vies")
if not oui(joueur and label is Label, "La scène contient « Joueur » et un Label « Vies »"): return
if not oui(joueur.get("vies") != null, "joueur.gd est attaché au nœud Joueur"): return
var vies = joueur.vies
var recus = []
joueur.vie_changee.connect(func(v): recus.append(v))
await act("ui_accept")
oui(joueur.vies == vies - 1, "Espace fait perdre une vie", "Il y avait %s vies, il y en a %s." % [vies, joueur.vies])
oui(recus == [vies - 1], "Le signal vie_changee transmet le nouveau nombre", "Émets-le une seule fois, après avoir retiré la vie : vie_changee.emit(vies)")
oui((vies - 1) in nb(label.text), "Le Label se met à jour grâce au signal", "Dans le script de la racine : $Joueur.vie_changee.connect(...)")

#### projet-course
noms: joueur.gd: vies, limite_chute, signal vie_changee | niveau.gd: finir(1)
var pieces = get_tree().get_nodes_in_group("pieces")
var ui = n("Interface")
var joueur = n("Joueur")
oui(pieces.size() >= 8, "Le niveau a au moins huit pièces dans le groupe « pieces »", "J'en compte %s." % pieces.size())
oui(n("Chrono").one_shot and n("Chrono").wait_time > 5 and not n("Chrono").is_stopped(), "Le Chrono est lancé, réglé et en One Shot", "Dans l'inspecteur du Timer : Wait Time à 60, One Shot et Autostart cochés.")
oui(not n("Rejouer").visible and not n("Message").visible, "Le message et le bouton sont cachés au départ")
var angle = pieces[0].global_transform if pieces else null
await w(10)
if pieces:
	var piece = pieces[0]
	oui(piece.global_transform != angle or change(await suivi(t("Sprite2D", piece), "rotation", 0.2)), "Les pièces tournent")
	var score = n("Score").text
	joueur.global_position = piece.global_position
	joueur.velocity = Vector2.ZERO
	await w(5)
	oui(not is_instance_valid(piece), "Le joueur ramasse une pièce en la touchant")
	oui(n("Score").text != score, "Le score affiché augmente", "La pièce doit appeler la fonction du groupe « score ».")
oui(not nb(n("Temps").text).is_empty(), "Le temps restant s'affiche")
var vies = joueur.vies
joueur.position.y = joueur.limite_chute + 100
await w(4)
oui(joueur.vies == vies - 1 and joueur.vies in nb(n("Vies").text), "Une chute retire une vie, et l'interface l'affiche")
c.finir("Test 123")
await deux()
oui(get_tree().paused, "finir() met le jeu en pause")
oui(n("Message").visible and n("Message").text.contains("Test 123"), "Elle affiche son message")
oui(n("Rejouer").visible and n("Rejouer").can_process(), "Le bouton Rejouer marche pendant la pause", "Inspecteur du bouton : Process > Mode sur Always.")
n("Rejouer").pressed.emit()
await deux()
oui(not get_tree().paused and n("Joueur") != joueur, "Rejouer enlève la pause et recharge la scène")

#### ennemi
rapide()
var places = await suivi(c, "position:x", 10)
if not oui(places.max() - places.min() > 20, "L'ennemi se déplace"): return
var sens = {}
for i in range(1, places.size()): sens[signf(places[i] - places[i - 1])] = true
oui(sens.has(1.0) and sens.has(-1.0), "Il fait demi-tour aux deux bouts", "Compare position.x avec depart + distance et depart - distance, puis change direction.")
var ancienne = s.get_instance_id()
bloc(c.global_position, Vector2(300, 60), "joueur")
await w(12)
oui(get_tree().current_scene and get_tree().current_scene.get_instance_id() != ancienne, "Toucher le joueur recharge la scène", "Dans la fonction liée à body_entered : get_tree().reload_current_scene.call_deferred()")

#### apparition
noms: modele_ennemi
if not oui(c.modele_ennemi is PackedScene, "La case modele_ennemi est remplie", "Fais glisser le fichier de l'ennemi dans la case de l'inspecteur, puis enregistre la scène."): return
var minuteur = t("Timer")
if not oui(minuteur and relie(minuteur, "timeout"), "Un Timer est connecté au script"): return
oui(proche(minuteur.wait_time, 3, 0.1) and not minuteur.is_stopped(), "Il sonne toutes les 3 secondes", "Mets Wait Time à 3 et coche Autostart.")
var chemin = c.modele_ennemi.resource_path
minuteur.timeout.emit()
minuteur.timeout.emit()
minuteur.timeout.emit()
await w(2)
var ennemis = tous("Node").filter(func(e): return e.scene_file_path == chemin and e.owner == null)
if oui(ennemis.size() >= 3, "Chaque signal crée un ennemi", "Utilise instantiate(), puis add_child()."):
	oui(change(ennemis.map(func(e): return e.position)), "Les ennemis apparaissent à des endroits différents", "Utilise randf_range() pour la position.")

#### effet
var place = c.global_position
var taille = c.scale
bloc(place, null, "joueur")
await w(5)
if not oui(is_instance_valid(c), "La pièce ne disparaît pas d'un coup", "Laisse le Tween supprimer la pièce avec tween_callback(queue_free)."): return
oui(c.scale.x < taille.x, "Elle rétrécit au contact du joueur", "tween.tween_property(self, \"scale\", Vector2.ZERO, 0.2)")
await sec(1)
oui(not is_instance_valid(c), "Elle est supprimée à la fin de l'animation", "Ajoute tween.tween_callback(queue_free) après l'animation.")

#### arrivee
var messages = get_tree().get_nodes_in_group("victoire")
if not oui(messages.size() > 0, "Un Label est dans le groupe « victoire »"): return
oui(not messages[0].is_visible_in_tree(), "Il est caché au départ", "Clique sur l'œil à côté du Label, ou décoche Visible.")
bloc(c.global_position, null, "joueur")
await w(5)
oui(messages[0].is_visible_in_tree(), "« Gagné ! » s'affiche à l'arrivée du joueur", "get_tree().call_group(\"victoire\", \"show\")")
oui(get_tree().paused, "Le jeu se met en pause", "get_tree().paused = true")

#### menu
var menu_scene = s.scene_file_path
var jouer = n("Jouer")
var quitter = n("Quitter")
if not oui(jouer is Button and quitter is Button, "Le menu a deux boutons nommés Jouer et Quitter"): return
oui(t("Label") and t("Label").text != "", "Il a un titre")
oui(relie(quitter, "pressed"), "Quitter est connecté")
if oui(relie(jouer, "pressed"), "Jouer est connecté", "$Jouer.pressed.connect(...)"):
	jouer.pressed.emit()
	await deux()
	await deux()
	oui(get_tree().current_scene and get_tree().current_scene.scene_file_path != menu_scene, "Jouer ouvre la scène du niveau", "Vérifie le chemin donné à change_scene_to_file().")

#### sauvegarde
noms: lire_record(0), proposer_score(1)
vide_user()
oui(c.lire_record() == 0, "Sans fichier, le record vaut 0", "Donne 0 comme valeur par défaut à get_value().")
c.proposer_score(30)
oui(c.lire_record() == 30, "Un meilleur score est enregistré", "lire_record() renvoie %s après un score de 30." % str(c.lire_record()))
c.proposer_score(20)
oui(c.lire_record() == 30, "Un score plus faible ne remplace pas le record")
c.proposer_score(45)
var d = autre()
oui(d.lire_record() == 45, "Le record est relu dans le fichier, comme après un redémarrage", "Enregistre-le avec save() dans un fichier user://")

#### projet-final
noms: arrivee.gd: signal franchie | joueur.gd: vies
var joueur = n("Joueur")
rapide(2)
var ennemi = scene("ennemi.tscn")
ennemi.position = Vector2(joueur.position.x, -4000)
c.add_child(ennemi)
var places = await suivi(ennemi, "position:x", 5)
oui(places.max() - places.min() > 20, "L'ennemi patrouille")
var vies = joueur.vies
joueur.global_position = ennemi.global_position
joueur.velocity = Vector2.ZERO
await w(6)
oui(joueur.vies == vies - 1, "Toucher un ennemi fait perdre une vie", "Il avait %s vies, il en a %s." % [vies, joueur.vies])
ennemi.queue_free()
var piece = scene("piece.tscn") if ou("piece.tscn") else n("Piece").duplicate()
piece.position = Vector2(joueur.position.x, -5000)
c.add_child(piece)
var score = n("Score").text
joueur.global_position = piece.global_position
joueur.velocity = Vector2.ZERO
await w(6)
oui(n("Score").text != score, "Ramasser une pièce augmente le score")
oui(is_instance_valid(piece) and piece.scale.x < 1, "La pièce rétrécit avant de disparaître")
var total = tous("Area2D").size()
n("Apparition").timeout.emit()
await w(2)
oui(tous("Area2D").size() > total, "Le Timer Apparition ajoute un ennemi", "Connecte son signal timeout, et remplis modele_ennemi dans l'inspecteur.")
vide_user()
n("Arrivee").franchie.emit()
await deux()
oui(get_tree().paused and n("Message").visible, "Franchir l'arrivée affiche le message de fin et met en pause")
oui(DirAccess.get_files_at("user://").size() > 0, "Le record est enregistré")
oui(n("Rejouer").can_process() and n("RetourMenu").can_process(), "Rejouer et RetourMenu marchent pendant la pause", "Process > Mode sur Always pour les deux.")
n("RetourMenu").pressed.emit()
await deux()
await deux()
if oui(n("Jouer"), "RetourMenu ouvre le menu"):
	oui(not nb(n("Record").text).is_empty(), "Le menu montre le record", "Il affiche « %s »." % n("Record").text)
	n("Jouer").pressed.emit()
	await deux()
	await deux()
	oui(n("Joueur"), "Jouer lance le niveau")
`);
