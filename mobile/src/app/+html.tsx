// Squelette HTML de chaque page du site web (rendu statique).
// Ce fichier tourne au moment de la fabrication du site (sur Vercel), pas dans le navigateur :
// pas de window ni de localStorage ici. Il ne sert QUE sur le web, jamais sur téléphone.
import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

export default function Racine({ children }: PropsWithChildren) {
  // headNodes : le titre, la description… de la page (fournis par generateMetadata).
  // bodyNodes : les scripts de l'app. Sans eux, les boutons ne marcheraient pas.
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();

  return (
    // lang="fr" : indique à Google et aux lecteurs d'écran que le site est en français.
    <html lang="fr" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        {/* Remet à zéro le défilement de la page, comme le fait Expo par défaut. */}
        <ScrollViewStyleReset />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
