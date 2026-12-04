// Petit hook réutilisable pour charger des données de façon asynchrone.
// Il renvoie trois choses : les données, si c'est en cours, et l'éventuelle erreur.
// "recharger" permet de relancer le chargement (bouton "Réessayer" après une erreur réseau).
import { useCallback, useEffect, useState } from 'react';

type Etat<T> = {
  donnees: T | null;
  chargement: boolean;
  erreur: boolean;
};

export function useChargement<T>(charger: () => Promise<T>) {
  const [etat, setEtat] = useState<Etat<T>>({ donnees: null, chargement: true, erreur: false });
  // Compteur incrémenté par "recharger" : le changer relance l'effet plus bas.
  const [essai, setEssai] = useState(0);

  useEffect(() => {
    // "annule" évite de mettre à jour un écran qui a déjà été quitté.
    let annule = false;
    charger()
      .then((donnees) => {
        if (!annule) setEtat({ donnees, chargement: false, erreur: false });
      })
      .catch(() => {
        if (!annule) setEtat({ donnees: null, chargement: false, erreur: true });
      });
    return () => {
      annule = true;
    };
    // "charger" change à chaque affichage s'il est écrit en ligne : on ne dépend volontairement que d'"essai".
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [essai]);

  // Relancer : on repasse en "chargement" ici (dans l'action), puis l'effet refait la requête.
  // (Au tout premier affichage, "chargement" vaut déjà true grâce à la valeur de départ.)
  const recharger = useCallback(() => {
    setEtat((precedent) => ({ ...precedent, chargement: true, erreur: false }));
    setEssai((n) => n + 1);
  }, []);

  return { ...etat, recharger };
}
