sleep 150
for a in "gayole=File:Boulogne-sur-Mer (62), porte Gayolle 1.jpg" "neuve=File:Boulogne-sur-Mer (62), porte Neuve, côté extérieur.jpg" "degres=File:Boulogne-sur-Mer (62), porte des Degrés 1.jpg" "louis16=File:Fontaine LOUIS XVI2.jpg" "godefroy=File:Boulogne-sur-Mer - Ville Haute - Place Godefroy de Bouillon - View WNW towards le Beffroi - the Belfry.jpg" "henri2=File:Boulogne-sur-Mer - Rue des Pipos - View SE on Buste of 'Henri II 1550'.jpg" "souvenir=File:19. Boulogne-sur-Mer — la Porte des Degrés et le Souvenir Français. – LL.jpg"; do
  for k in 1 2 3; do python scripts/commons.py get "$a" && break; sleep 90; done
  sleep 15
done
