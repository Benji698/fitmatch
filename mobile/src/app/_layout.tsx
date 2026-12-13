// Layout racine : le tout premier composant affiché, qui "enveloppe" toute l'app.
// Il charge la police, garde l'écran de démarrage le temps du chargement,
// partage la session et déclare la pile de navigation principale.
import {
  InstrumentSerif_400Regular,
  InstrumentSerif_400Regular_Italic,
} from '@expo-google-fonts/instrument-serif';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
// useFonts vient d'expo-font (et non du paquet Google Fonts) : cette version sait
// préparer les polices pendant la fabrication du site web, sans attendre. Sinon,
// les pages générées pour Google seraient vides.
import { useFonts } from 'expo-font';
import { DefaultTheme, SplashScreen, Stack, ThemeProvider, type Theme } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { SessionProvider, useSession } from '@/lib/session';
import { couleurs, polices } from '@/theme/theme';

// "Ancre" de la pile de navigation : quand une page est ouverte directement par son adresse
// (lien partagé vers une fiche coach, rechargement de la page sur le web…), Expo Router
// place d'abord les onglets client EN DESSOUS. Ainsi, la flèche retour ramène toujours
// vers les onglets au lieu de ne mener nulle part.
// Sur le web, pas d'ancre : le navigateur a son propre bouton retour, et sinon l'écran
// d'accueil de l'app serait ajouté dans le HTML de chaque page (Google le lirait partout).
export const unstable_settings = Platform.OS === 'web' ? {} : { anchor: '(client)/(onglets)' };

// Garde l'écran de démarrage (logo) affiché tant qu'on n'a pas dit "c'est prêt".
// Appelé en dehors du composant : il faut le faire le plus tôt possible.
SplashScreen.preventAutoHideAsync();

// Thème de navigation : on part du thème clair et on y met nos couleurs.
// Défini hors du composant pour ne pas le recréer à chaque affichage.
const themeFitMatch: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: couleurs.accentTexte,
    background: couleurs.fond,
    card: couleurs.fond,
    text: couleurs.texte,
    border: couleurs.bordure,
  },
};

export default function LayoutRacine() {
  // useFonts charge les fichiers de police. "policesPretes" passe à true une fois fini.
  // (On utilise useFonts plutôt que le plugin de configuration pour rester compatible Expo Go.)
  const [policesPretes, erreurPolices] = useFonts({
    // Style « Argile » : Instrument Serif pour les grands titres et le logo,
    // Plus Jakarta Sans pour tout le reste.
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  // Tant que les polices ne sont pas là, on n'affiche rien (l'écran de démarrage reste visible).
  // En cas d'erreur, on continue quand même avec la police du système.
  if (!policesPretes && !erreurPolices) return null;

  return (
    <SessionProvider>
      <ThemeProvider value={themeFitMatch}>
        {/* Texte de la barre d'état (heure, batterie) en foncé, car le fond est clair. */}
        <StatusBar style="dark" />
        <Navigation />
      </ThemeProvider>
    </SessionProvider>
  );
}

// Séparé de LayoutRacine car il a besoin de la session (fournie par SessionProvider au-dessus).
function Navigation() {
  const { chargement } = useSession();

  // Quand on sait si quelqu'un est connecté, on cache l'écran de démarrage.
  useEffect(() => {
    if (!chargement) SplashScreen.hideAsync();
  }, [chargement]);

  if (chargement) return null;

  return (
    // Stack = pile d'écrans native : chaque nouvel écran glisse par-dessus le précédent.
    <Stack
      screenOptions={{
        // Par défaut, une barre de titre native avec bouton retour, aux couleurs de l'app.
        headerStyle: { backgroundColor: couleurs.fond },
        headerTintColor: couleurs.texte, // couleur du bouton retour
        headerTitleStyle: { fontFamily: polices.serif, fontSize: 22 }, // titre en Instrument Serif
        headerShadowVisible: false, // pas de trait sous la barre
        headerBackButtonDisplayMode: 'minimal', // flèche seule, sans le nom de l'écran précédent
        contentStyle: { backgroundColor: couleurs.fond },
      }}>
      {/* Écrans sans barre de titre : ils gèrent eux-mêmes leur haut d'écran. */}
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="bienvenue" options={{ headerShown: false, animation: 'fade' }} />
      {/* Page de retour après un paiement Stripe : pas de barre, pas de retour vers la page de paiement. */}
      <Stack.Screen name="merci" options={{ headerShown: false }} />
      {/* "title" sert aussi de texte au bouton retour des écrans suivants (sur le web). */}
      <Stack.Screen name="(client)/(onglets)" options={{ headerShown: false, animation: 'fade', title: 'Accueil' }} />
      <Stack.Screen name="pro/(onglets)" options={{ headerShown: false, animation: 'fade', title: 'Tableau de bord' }} />
      <Stack.Screen name="pro/demande/[id]" options={{ title: 'Demande reçue' }} />
      {/* La fiche coach dessine ses propres boutons ronds sur le visuel (maquette « Coach »). */}
      <Stack.Screen name="coach/[slug]" options={{ headerShown: false, title: 'Fiche coach' }} />
      <Stack.Screen name="demande/nouvelle/[coachId]" options={{ title: 'Contacter' }} />
      <Stack.Screen name="demande/[id]" options={{ title: 'Ma demande' }} />
      <Stack.Screen name="avis/nouveau/[demandeId]" options={{ title: 'Laisser un avis' }} />
      {/* Le questionnaire dessine son propre haut d'écran (croix + progression). */}
      <Stack.Screen name="matching/index" options={{ headerShown: false, title: 'Matching' }} />
      {/* Résultats : le grand titre « N coachs pour toi » est dans la page, la barre reste vide. */}
      <Stack.Screen name="matching/resultats" options={{ title: '' }} />

      {/* Écrans de compte : le grand titre est déjà dans la page, la barre reste vide. */}
      <Stack.Screen name="(auth)/connexion" options={{ title: '' }} />
      <Stack.Screen name="(auth)/inscription" options={{ title: '' }} />
      <Stack.Screen name="(auth)/verifier-email" options={{ title: '' }} />
      <Stack.Screen name="(auth)/mot-de-passe-oublie" options={{ title: '' }} />

      {/* Fenêtres qui montent du bas (modales natives) [navigation.md §4.5]. */}
      <Stack.Screen
        name="filtres"
        options={{ presentation: 'formSheet', title: 'Filtres', sheetAllowedDetents: [0.75, 1] }}
      />
      <Stack.Screen
        name="signaler"
        options={{ presentation: 'formSheet', title: 'Signaler', sheetAllowedDetents: [0.6] }}
      />
    </Stack>
  );
}
