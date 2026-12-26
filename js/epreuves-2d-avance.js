"use strict";

// Épreuves des modules 7 à 10 du parcours 2D.
ajouterEpreuves(String.raw`
#### enumerations
var saisons = c.get_script().get_script_constant_map().get("Saison")
oui(saisons is Dictionary and saisons.size() == 4, "L'enum Saison contient quatre valeurs", "enum Saison { PRINTEMPS, ETE, AUTOMNE, HIVER }")
var l = lignes()
if not oui(l.size() >= 5, "Cinq saisons défilent dans la Sortie", "Je vois %s lignes." % l.size()): return
var vues = {}
for i in 4: vues[l[-5 + i]] = true
oui(vues.size() == 4, "Chaque saison a sa propre phrase", "Renvoie un texte différent dans chaque cas du match.")
oui(l[-1] == l[-5], "Après l'hiver, le printemps revient", "Utilise le reste de la division : (saison + 1) % Saison.size()")

#### classes
noms: classe Potion: nom, puissance, decrire(0)
var potion = classe("Potion").new("Élixir de test", 12)
oui(potion.nom == "Élixir de test" and potion.puissance == 12, "Potion.new() remplit le nom et la puissance", "_init() reçoit d'abord le nom, puis la puissance.")
oui(str(potion.decrire()).contains("Élixir de test"), "decrire() renvoie une phrase avec le nom", "Elle renvoie « %s »." % str(potion.decrire()))
oui(lignes().size() >= 4, "Les trois potions, puis la puissance totale, s'affichent")

#### heritage
noms: classe Monstre: vie, crier(0), blesser(1) | classe Dragon: vie, crier(0), blesser(1)
var monstre = classe("Monstre").new()
var dragon = classe("Dragon").new()
oui(classe("Dragon").get_base_script() == classe("Monstre"), "Dragon étend Monstre", "Écris extends Monstre dans dragon.gd.")
oui(monstre.crier() != dragon.crier(), "Le dragon a son propre cri")
monstre.vie = 40
dragon.vie = 40
monstre.blesser(10)
dragon.blesser(10)
oui(monstre.vie == 30, "10 dégâts retirent 10 au monstre", "Il passe de 40 à %s." % monstre.vie)
oui(dragon.vie == 35, "10 dégâts ne retirent que 5 au dragon", "Il passe de 40 à %s. Appelle super(degats / 2)." % dragon.vie)
oui(lignes().size() >= 2, "Les deux cris s'affichent dans la Sortie")

#### composants
noms: classe Sante: maximum, vie, blesser(1), soigner(1), signal changee, signal epuisee
var sante = classe("Sante").new()
sante.maximum = 5
s.add_child(sante)
var fins = []
var changements = []
sante.epuisee.connect(func(): fins.append(1))
sante.changee.connect(func(_a = null, _b = null): changements.append(1))
oui(sante.vie == 5, "La vie commence au maximum", "Dans _ready() : vie = maximum")
sante.blesser(3)
oui(sante.vie == 2, "blesser(3) retire 3 points", "La vie passe de 5 à %s." % sante.vie)
sante.soigner(50)
oui(sante.vie == 5, "soigner() ne dépasse pas le maximum")
oui(changements.size() == 2, "changee est émis à chaque changement")
sante.blesser(50)
sante.blesser(50)
oui(sante.vie == 0, "La vie ne descend pas sous zéro")
oui(fins.size() == 1, "epuisee n'est émis qu'une seule fois", "Je l'ai reçu %s fois. Quitte blesser() si la vie vaut déjà 0." % fins.size())
oui(not lignes().is_empty(), "Le mannequin réagit aux signaux")

#### autoload
noms: partie.gd: pieces, gagner_pieces(1), depenser(1)
var partie = global("Partie")
if partie == null: return
partie.pieces = 5
partie.gagner_pieces(3)
oui(partie.pieces == 8, "gagner_pieces(3) ajoute 3 pièces")
oui(partie.depenser(6) == true and partie.pieces == 2, "depenser(6) retire 6 pièces et renvoie true")
oui(partie.depenser(6) == false and partie.pieces == 2, "Sans assez de pièces, depenser() renvoie false et ne change rien")
n("Piece").pressed.emit()
oui(partie.pieces == 3, "Le bouton Piece ajoute une pièce")
var ancienne = s.get_instance_id()
n("Suivant").pressed.emit()
await deux()
await deux()
oui(get_tree().current_scene.get_instance_id() != ancienne, "Le bouton Suivant recharge la scène")
oui(partie.pieces == 3, "Le total reste après le changement de scène")

#### bus-signaux
noms: evenements.gd: signal ennemi_vaincu
var bus = global("Evenements")
if bus == null: return
var compteur = n("Compteur")
var recus = []
bus.ennemi_vaincu.connect(func(nom): recus.append(nom))
await act("ui_accept")
if not oui(recus.size() == 1, "Espace émet ennemi_vaincu", "Evenements.ennemi_vaincu.emit(\"Gobelin\")"): return
oui(n("Ennemi") == null, "L'ennemi disparaît")
oui(1 in nb(compteur.text) and compteur.text.contains(str(recus[0])), "Le compteur affiche le nom et le total", "Il affiche « %s »." % compteur.text)
bus.ennemi_vaincu.emit("Dragon")
await deux()
oui(2 in nb(compteur.text) and compteur.text.contains("Dragon"), "Il compte aussi les ennemis suivants")

#### ressources
noms: contenu | classe FicheObjet: nom, prix, image, description
if not oui(c.contenu.size() >= 3, "Le coffre contient trois fiches", "Il en contient %s. Fais glisser tes ressources .tres dans le tableau de l'inspecteur." % c.contenu.size()): return
if not oui(c.contenu.all(func(f): return f != null), "Aucune case du tableau n'est vide"): return
var total = 0
for fiche in c.contenu: total += fiche.prix
oui(change(c.contenu.map(func(f): return f.nom)), "Chaque fiche a son propre nom", "Ouvre chaque ressource et remplis ses propriétés dans l'inspecteur.")
oui(c.contenu.all(func(f): return dit(f.nom)), "Le nom de chaque objet s'affiche")
oui(total in nb(sortie()), "La valeur totale s'affiche : %s" % total)

#### debogage
noms: moyenne(1), meilleure(1)
var notes: Array[int] = [12, 15, 9, 18]
var une: Array[int] = [10]
var negatives: Array[int] = [-5, -2, -9]
oui(proche(c.moyenne(notes), 13.5), "La moyenne de 12, 15, 9 et 18 est 13,5", "Ta fonction renvoie %s. Regarde combien de fois la boucle tourne, et le type de total." % str(c.moyenne(notes)))
oui(proche(c.moyenne(une), 10), "La moyenne d'une seule note est cette note", "Elle renvoie %s." % str(c.moyenne(une)))
oui(c.meilleure(notes) == 18, "La meilleure note est 18")
oui(c.meilleure(negatives) == -2, "meilleure() marche aussi avec des nombres négatifs", "Elle renvoie %s au lieu de -2. Pars de la première valeur, et non de 0." % str(c.meilleure(negatives)))
oui(code("debogage.gd").contains("assert("), "Un assert() refuse un tableau vide", "assert(not valeurs.is_empty(), \"...\")")

#### projet-fondations
noms: partie.gd: pieces, gagner_pieces(1), depenser(1) | evenements.gd: signal vie_changee, signal pieces_changees, signal ennemi_vaincu, signal joueur_vaincu | classe Sante: vie, maximum, preparer(1), blesser(1) | classe FicheEnnemi: nom, vie, vitesse, butin | classe Ennemi: fiche
var partie = global("Partie")
var bus = global("Evenements")
if partie == null or bus == null: return
var joueur = n("Joueur")
var sante = n("Sante", joueur)
oui(fichiers.filter(func(f): return f.get_extension() == "tres").size() >= 3, "Trois fiches d'ennemis sont enregistrées", "Dans le Système de fichiers : clic droit > Créer > Ressource > FicheEnnemi.")
partie.pieces = 0
partie.gagner_pieces(4)
await deux()
oui(4 in nb(n("Pieces").text), "L'interface affiche les pièces gagnées", "Partie émet Evenements.pieces_changees, et l'interface l'écoute.")
oui(partie.depenser(10) == false and partie.pieces == 4, "On ne peut pas dépenser plus que ce qu'on a")
await arene(joueur)
if not oui(joueur.is_on_floor(), "Le joueur tombe et se pose"): return
oui(await saute(joueur) > 30, "Il saute avec Espace")
var ennemi = scene("ennemi.tscn")
ennemi.position = joueur.global_position + Vector2(600, 0)
c.add_child(ennemi)
var trajet = await suivi(ennemi, "position:x", 0.5)
oui(change(trajet), "L'ennemi patrouille")
var points = n("Sante", ennemi)
var vie = points.vie
var avant = partie.pieces
for i in 90:
	if not is_instance_valid(ennemi) or points.vie < vie: break
	joueur.global_position.x = ennemi.global_position.x
	if i == 0: joueur.global_position.y = ennemi.global_position.y - 120
	await w(1)
oui(not is_instance_valid(ennemi) or points.vie < vie, "Sauter sur un ennemi le blesse")
if is_instance_valid(ennemi): points.blesser(999)
await w(3)
oui(not is_instance_valid(ennemi) and partie.pieces > avant, "Un ennemi vaincu disparaît et donne son butin")
await attend(func(): return joueur.is_on_floor(), 4)
await sec(1)
var autre_ennemi = scene("ennemi.tscn")
autre_ennemi.position = joueur.global_position + Vector2(110, 0)
c.add_child(autre_ennemi)
vie = sante.vie
touche("ui_right", true)
await attend(func(): return sante.vie < vie, 2)
touche("ui_right", false)
oui(sante.vie == vie - 1, "Toucher un ennemi de côté coûte un point de vie", "La vie passe de %s à %s." % [vie, sante.vie])
autre_ennemi.queue_free()
var ancienne = s.get_instance_id()
sante.vie = 1
sante.blesser(5)
await deux()
await deux()
oui(get_tree().current_scene and get_tree().current_scene.get_instance_id() != ancienne, "Le niveau recommence quand le joueur est vaincu")

#### acceleration
noms: vitesse, acceleration, freinage
c.vitesse = 300.0
c.acceleration = 600.0
c.freinage = 1200.0
await arene(c)
touche("ui_right", true)
await sec(0.2)
var debut = c.velocity.x
await sec(0.6)
var plein = c.velocity.x
touche("ui_right", false)
await sec(0.1)
var frein = c.velocity.x
await sec(0.4)
if not oui(plein > 250, "Le personnage atteint sa vitesse maximale", "Après 0,8 seconde, sa vitesse est de %d au lieu de 300." % plein): return
oui(debut > 20 and debut < 240, "Il accélère peu à peu", "Utilise move_toward(velocity.x, cible, acceleration * delta).")
oui(frein > 20 and frein < 285, "Il ralentit peu à peu quand on lâche la touche")
oui(absf(c.velocity.x) < 1, "Il finit par s'arrêter")
c.freinage = 100.0
await pousse(["ui_right"], c, 40)
await sec(0.3)
oui(c.velocity.x > 100, "freinage règle la distance d'arrêt", "Utilise freinage quand aucune touche n'est pressée.")

#### saut-variable
await arene(c)
if not oui(c.is_on_floor(), "Le personnage se pose sur le sol"): return
var grand = await saute(c, 60)
var petit = await saute(c, 3)
if not oui(grand > 30, "Espace le fait sauter"): return
oui(petit < grand * 0.75, "Un appui court donne un petit saut", "Saut long : %d pixels, saut court : %d. Au relâchement, multiplie velocity.y par 0.4 si elle est négative." % [grand, petit])
touche("ui_accept", true)
await sec(0.1)
var a = c.velocity.y
await w(5)
var montee = c.velocity.y - a
await attend(func(): return c.velocity.y > 30, 3)
a = c.velocity.y
await w(5)
var descente = c.velocity.y - a
touche("ui_accept", false)
oui(descente > montee * 1.2, "La gravité est plus forte pendant la descente", "Multiplie la gravité par 1.6 quand velocity.y > 0.")

#### coyote
noms: delai_sol
await arene(c)
if not oui(c.is_on_floor(), "Le personnage se pose sur le sol"): return
c.global_position.y -= 80
await w(3)
await act("ui_accept")
oui(c.velocity.y < -80, "Juste après avoir quitté le sol, il peut encore sauter", "Autorise le saut tant que delai_sol > 0, au lieu de is_on_floor().")
await attend(func(): return c.is_on_floor(), 4)
await w(3)
c.global_position.y -= 700
await sec(0.3)
await act("ui_accept")
oui(c.velocity.y > 0, "Plus tard, il ne peut plus sauter", "Retire delta à delai_sol quand il est en l'air.")
await attend(func(): return c.is_on_floor(), 4)
await w(3)
await act("ui_accept")
oui(c.delai_sol <= 0, "Le délai est remis à zéro après un saut", "Sinon, deux appuis rapides donnent deux sauts.")

#### saut-memoire
noms: saut_demande
await arene(c)
if not oui(c.is_on_floor(), "Le personnage se pose sur le sol"): return
oui(await saute(c) > 20, "Il saute quand il est au sol")
c.global_position.y -= 45
c.velocity.y = 0
await w(13)
await act("ui_accept")
oui(await attend(func(): return c.velocity.y < -50, 0.3), "Un appui juste avant de toucher le sol donne un saut", "Au sol, vérifie si saut_demande > 0.")
await attend(func(): return c.is_on_floor(), 4)
await w(3)
c.global_position.y -= 400
c.velocity.y = 0
await w(2)
await act("ui_accept")
await attend(func(): return c.is_on_floor(), 4)
await w(5)
oui(c.is_on_floor(), "Un appui trop ancien est oublié", "Retire delta à saut_demande à chaque pas.")

#### double-saut
noms: sauts_en_air, sauts_restants
await arene(c)
if not oui(c.is_on_floor(), "Le personnage se pose sur le sol"): return
c.sauts_en_air = 1
await w(2)
touche("ui_accept", true)
await w(3)
var premier = c.velocity.y
touche("ui_accept", false)
await sec(0.2)
oui(premier < -80, "Il saute depuis le sol")
touche("ui_accept", true)
await w(3)
var second = c.velocity.y
touche("ui_accept", false)
oui(second < -80, "Il peut sauter une fois de plus en l'air")
oui(second > premier, "Le deuxième saut est moins fort", "Premier : %d, deuxième : %d." % [-premier, -second])
await sec(0.25)
var avant = c.velocity.y
await act("ui_accept")
oui(c.velocity.y > avant, "Un troisième saut est refusé", "Retire 1 à sauts_restants à chaque saut en l'air.")
await attend(func(): return c.is_on_floor(), 5)
await w(3)
oui(c.sauts_restants == 1, "Le compteur revient à 1 au sol")

#### saut-mural
await arene(c)
bloc(c.global_position + Vector2(80, -800), Vector2(40, 3000))
c.global_position.y -= 900
touche("ui_right", true)
await sec(0.9)
oui(c.is_on_wall() and c.velocity.y < 130, "Contre un mur, il glisse lentement", "Il descend à %d pixels par seconde. Limite velocity.y à 80 avec minf()." % c.velocity.y)
touche("ui_accept", true)
await w(3)
var v = c.velocity
touche("ui_accept", false)
oui(v.y < -80, "Il peut sauter depuis le mur", "Utilise is_on_wall_only().")
oui(v.x < -50, "Le saut l'éloigne du mur, même si on pousse vers lui", "Utilise get_wall_normal().x, et ignore les flèches pendant 0,15 seconde.")
touche("ui_right", false)

#### ruee
if not action("ruee"): return
await arene(c)
await pousse(["ui_left"], c, 10)
touche("ui_left", true)
await w(5)
var marche = absf(c.velocity.x)
touche("ui_left", false)
await sec(0.2)
c.global_position.y -= 500
await sec(0.2)
touche("ruee", true)
await w(5)
var v = c.velocity
touche("ruee", false)
oui(v.x < -marche * 1.4 and marche > 10, "La ruée est rapide et suit le dernier sens regardé", "Retiens le signe du dernier déplacement. Marche : %d, ruée : %d." % [marche, -v.x])
oui(absf(v.y) < 5, "La gravité est coupée pendant la ruée")
await sec(0.3)
oui(absf(c.velocity.x) < marche * 1.2, "Elle s'arrête après 0,18 seconde")
await act("ruee")
oui(absf(c.velocity.x) < marche * 1.2, "Il faut attendre avant la suivante")
await sec(1)
touche("ruee", true)
await w(4)
oui(absf(c.velocity.x) > marche * 1.4, "Elle est de nouveau prête après 0,8 seconde")
touche("ruee", false)

#### animations
noms: choisir_animation(0)
var image_animee = n("Animation")
var noms_animations = image_animee.sprite_frames.get_animation_names() if image_animee.sprite_frames else []
oui(["repos", "course", "saut", "chute"].all(func(a): return a in noms_animations), "Les animations repos, course, saut et chute existent")
await arene(c)
await w(5)
oui(image_animee.animation == "repos", "À l'arrêt : repos", "C'est « %s » qui joue." % image_animee.animation)
touche("ui_right", true)
await w(10)
oui(image_animee.animation == "course", "En marchant : course")
touche("ui_right", false)
await w(10)
touche("ui_accept", true)
await w(6)
oui(image_animee.animation == "saut", "En montant : saut", "Vérifie d'abord s'il est en l'air, puis le signe de velocity.y.")
touche("ui_accept", false)
c.global_position.y -= 400
await attend(func(): return c.velocity.y > 50, 3)
await w(2)
oui(image_animee.animation == "chute", "En descendant : chute")

#### projet-heros
noms: sauts_en_air, peut_grimper, peut_ruer, repousser(1)
await arene(c)
if not oui(c.is_on_floor(), "Le héros se pose sur le sol"): return
touche("ui_right", true)
await w(3)
var debut = c.velocity.x
await sec(0.5)
var plein = c.velocity.x
touche("ui_right", false)
await sec(0.5)
oui(debut < plein * 0.9 and plein > 50, "Il accélère peu à peu")
var grand = await saute(c, 60)
var petit = await saute(c, 3)
oui(petit < grand * 0.8, "Un appui court donne un petit saut")
c.global_position.y -= 80
await w(3)
await act("ui_accept")
oui(c.velocity.y < -50, "Le délai de grâce marche")
await attend(func(): return c.is_on_floor(), 4)
c.global_position.y -= 700
await sec(0.3)
c.sauts_en_air = 1
await act("ui_accept")
oui(c.velocity.y < -50, "Il a un double saut")
await sec(0.3)
if action("ruee"):
	c.peut_ruer = true
	await act("ruee", 4)
	oui(absf(c.velocity.x) > plein * 1.3, "Il a une ruée")
	await sec(1.2)
	c.peut_ruer = false
	await act("ruee", 4)
	oui(absf(c.velocity.x) < plein * 1.2, "peut_ruer = false retire la ruée")
await attend(func(): return c.is_on_floor(), 4)
await w(3)
c.sauts_en_air = 0
await w(3)
await act("ui_accept")
await sec(0.25)
var vy = c.velocity.y
await act("ui_accept")
oui(c.velocity.y > vy, "sauts_en_air = 0 retire le double saut")
await attend(func(): return c.is_on_floor(), 4)
c.repousser(Vector2(-300, -200))
await w(2)
oui(c.velocity.x < -50 and c.velocity.y < 0, "repousser() le projette")

#### couches
var noms_couches = {}
for i in range(1, 33):
	var nom = ProjectSettings.get_setting("layer_names/2d_physics/layer_%s" % i, "")
	if nom: noms_couches[nom.to_lower()] = i
if not oui(["monde", "joueur", "ennemis", "attaques"].all(func(x): return noms_couches.has(x)), "Les couches monde, joueur, ennemis et attaques ont un nom", "Projet > Paramètres du projet > Noms des couches > Physique 2D."): return
var sol = t("StaticBody2D")
oui(sol and sol.get_collision_layer_value(noms_couches.monde), "Le sol est un StaticBody2D sur la couche monde")
var joueur = n("Joueur")
var ennemis = tous("CharacterBody2D").filter(func(e): return e != joueur)
if not oui(joueur is CharacterBody2D and ennemis.size() >= 2, "Il y a un « Joueur » et deux ennemis, des CharacterBody2D"): return
oui(joueur.collision_layer == 1 << (noms_couches.joueur - 1), "Le joueur est seulement sur la couche joueur")
oui(joueur.get_collision_mask_value(noms_couches.monde) and joueur.get_collision_mask_value(noms_couches.ennemis), "Son masque voit le monde et les ennemis")
for e in ennemis.slice(0, 2):
	oui(e.collision_layer == 1 << (noms_couches.ennemis - 1), "%s est seulement sur la couche ennemis" % e.name)
	oui(e.get_collision_mask_value(noms_couches.monde) and e.get_collision_mask_value(noms_couches.joueur) and not e.get_collision_mask_value(noms_couches.ennemis), "%s voit le monde et le joueur, mais pas les autres ennemis" % e.name)

#### zones-attaque
noms: classe ZoneSensible: camp, recevoir(1) | classe ZoneAttaque: camp, degats | classe Sante: vie, maximum, blesser(1)
var sante = n("Sante")
var zone = n("ZoneSensible")
var attaque = classe("ZoneAttaque").new()
attaque.degats = 2
attaque.camp = "a"
zone.camp = "b"
sante.maximum = 10
sante.vie = 10
zone.recevoir(attaque)
oui(sante.vie == 8, "recevoir() blesse la Sante du parent", "La vie passe de 10 à %s avec une attaque de 2." % sante.vie)
zone.camp = "a"
zone.recevoir(attaque)
oui(sante.vie == 8, "Une attaque ne blesse pas son propre camp")
zone.camp = "b"
var forme = CollisionShape2D.new()
forme.shape = RectangleShape2D.new()
forme.shape.size = Vector2(30, 30)
attaque.add_child(forme)
attaque.position = zone.global_position + Vector2(0, -5000)
s.add_child(attaque)
await w(3)
attaque.global_position = zone.global_position
await w(5)
oui(sante.vie == 6, "Quand les deux zones se touchent, le coup part tout seul", "Dans ZoneAttaque, connecte area_entered et appelle zone.recevoir(self).")

#### projectile
noms: projectile.gd: direction
var tir = scene("projectile.tscn")
tir.direction = Vector2.DOWN
tir.position = Vector2(-3000, 0)
s.add_child(tir)
await sec(0.3)
oui(tir.position.y > 30 and absf(tir.position.x + 3000) < 5, "Le projectile avance dans sa direction")
await sec(2.2)
oui(not is_instance_valid(tir), "Il disparaît après deux secondes")
if not action("tirer"): return
c = par("tireur.gd")
await souris(Vector2(40, 400))
var vers = c.global_position.direction_to(c.get_global_mouse_position())
touche("tirer", true)
await deux()
touche("tirer", false)
var tirs = nes_de("projectile.gd")
if oui(tirs.size() == 1, "Un appui crée un projectile", "J'en trouve %s." % tirs.size()):
	oui(tirs[0].global_position.distance_to(c.global_position) < 200, "Il part du tireur")
	oui(tirs[0].direction.dot(vers) > 0.98, "Il part vers la souris", "global_position.direction_to(get_global_mouse_position())")

#### cadence
noms: arme | classe FicheArme: nom, delai, nombre, dispersion
if not action("tirer"): return
var arme = classe("FicheArme").new()
arme.nombre = 5
arme.delai = 20.0
c.arme = arme
var compter = func(): return maxi(lignes().size(), tous("Node").size())
await w(3)
efface()
var base = tous("Node").size()
touche("tirer", true)
await sec(0.3)
touche("tirer", false)
var tirs = maxi(lignes().size(), tous("Node").size() - base)
oui(tirs == 5, "Un tir avec nombre = 5 donne cinq projectiles", "J'en compte %s, en regardant les lignes de la Sortie et les nœuds créés." % tirs)
var c2 = autre()
arme = classe("FicheArme").new()
arme.nombre = 1
arme.delai = 0.1
c2.arme = arme
c.arme = arme
c.set_process(false)
c.set_physics_process(false)
await w(3)
efface()
base = tous("Node").size()
touche("tirer", true)
await sec(1.0)
touche("tirer", false)
tirs = maxi(lignes().size(), tous("Node").size() - base)
oui(tirs >= 5 and tirs <= 12, "Tenir la touche tire en continu, au rythme de delai", "Avec un délai de 0,1 seconde, j'attends environ dix tirs en une seconde, et j'en compte %s." % tirs)

#### recul
noms: recul, repousser(2)
c.global_position += Vector2(50000, -3000)
await w(2)
c.repousser(c.global_position + Vector2(50, 0), 400)
oui(c.recul.x < -300, "Un attaquant à droite repousse vers la gauche", "Calcule origine.direction_to(global_position) * force.")
var x = c.global_position.x
await sec(0.2)
oui(c.global_position.x < x - 10, "L'ennemi recule vraiment", "Ajoute recul à velocity avant move_and_slide().")
await sec(1.5)
oui(c.recul.length() < 1, "Le recul s'éteint peu à peu", "recul = recul.move_toward(Vector2.ZERO, amorti * delta)")
c.repousser(c.global_position + Vector2(-50, 0), 400)
oui(c.recul.x > 300, "Un attaquant à gauche repousse vers la droite")

#### invincibilite
noms: vie, intouchable, blesser(1)
c.vie = 5
c.blesser(1)
oui(c.vie == 4 and c.intouchable, "Un coup retire un point et active la protection")
c.blesser(1)
oui(c.vie == 4, "Pendant la protection, les coups ne comptent pas", "Quitte blesser() si intouchable est vraie.")
var opacites = await suivi(t("Sprite2D", c), "modulate:a", 0.5)
oui(opacites.min() < 0.7 and opacites.max() > 0.7, "L'image clignote")
oui(await attend(func(): return not c.intouchable, 5), "La protection s'arrête", "Après await tween.finished, remets intouchable à false. Un Tween en boucle sans fin n'émet jamais finished.")
c.blesser(1)
oui(c.vie == 3, "Ensuite, les coups comptent de nouveau")

#### barre-vie
noms: barre_vie.gd: suivre(1) | classe Sante: vie, maximum, blesser(1)
var barre = n("BarreVie")
var sante = n("Sante")
oui(proche(barre.max_value, sante.maximum) and proche(barre.value, sante.vie), "La barre est pleine au départ", "Règle max_value et value dans suivre().")
oui(not barre.show_percentage, "Le pourcentage est caché", "Décoche Show Percentage dans l'inspecteur.")
var vie = sante.vie
sante.blesser(ceili(sante.maximum * 0.4))
await sec(0.05)
var milieu = barre.value
await sec(1)
oui(proche(barre.value, sante.vie, 0.6), "Elle suit la vie", "Elle affiche %s pour %s points de vie." % [barre.value, sante.vie])
oui(milieu > sante.vie, "Le changement est animé", "Anime value avec un Tween.")
var couleur = barre.modulate
sante.blesser(ceili(sante.maximum * 0.4))
await sec(0.5)
oui(barre.modulate != couleur, "Elle change de couleur sous 30 % de vie")

#### impact
noms: impact(1)
var cible = n("Cible")
var taille = cible.scale.x
c.impact(0.1)
await images(2)
oui(Engine.time_scale < 0.5, "Le temps ralentit au moment du coup", "Engine.time_scale = 0.05")
oui(cible.scale.x > taille, "La cible grossit")
await images(90)
oui(proche(Engine.time_scale, 1), "Le temps reprend très vite", "Le minuteur doit ignorer time_scale : create_timer(duree, true, false, true)")
await images(40)
oui(proche(cible.scale.x, taille, 0.05), "La cible reprend sa taille")
Engine.time_scale = 1

#### projet-arene
noms: vagues | classe Projectile: direction
oui(c.vagues.size() >= 5, "Il y a au moins cinq vagues", "J'en compte %s." % c.vagues.size())
var joueur = n("Joueur")
oui(n("ZoneSensible", joueur).camp == "joueur", "La ZoneSensible du héros est dans le camp « joueur »", "Règle-la dans l'inspecteur.")
var ennemis = get_tree().get_nodes_in_group("ennemis")
if not oui(ennemis.size() > 0, "La première vague arrive"): return
for e in ennemis: e.queue_free()
await w(3)
oui(await attend(func(): return not get_tree().get_nodes_in_group("ennemis").is_empty(), 5), "La vague suivante arrive quand il n'y a plus d'ennemis")
oui(n("Message").visible and n("Message").text != "", "Elle est annoncée à l'écran")
c.set_process(false)
for e in get_tree().get_nodes_in_group("ennemis"): e.queue_free()
await arene(joueur)
await pousse(["ui_right"], joueur, 5)
await sec(0.4)
if not action("attaquer") or not action("tirer"): return
var ennemi = scene("ennemi.tscn")
ennemi.position = joueur.global_position + Vector2(66, 0)
c.add_child(ennemi)
ennemi.set_physics_process(false)
await w(3)
var sante = n("Sante", ennemi)
sante.vie = 50
await act("attaquer")
await sec(0.3)
oui(sante.vie < 50, "La lame blesse un ennemi proche", "Place la Lame du côté où regarde le héros.")
ennemi.global_position.x += 200
var vie = sante.vie
await sec(1)
await act("tirer")
oui(nes_de("projectile.gd").size() > 0, "« tirer » lance un projectile")
await sec(1)
oui(sante.vie < vie, "Le projectile blesse l'ennemi")
`);
