// Version téléphone (iOS / Android) : ajoute "localStorage", qui n'existe pas
// nativement dans une app mobile. Il est rangé dans une petite base SQLite sur le téléphone.
// Sur le web, c'est le fichier stockage-local.web.ts qui est utilisé à la place.
import 'expo-sqlite/localStorage/install';
