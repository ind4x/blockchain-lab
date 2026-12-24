// La page : le hook fournit l'état et les actions, les composants affichent.
import { useState } from "react";
import { useDirham } from "./hooks/useDirham.js";
import { GUICHETS } from "./utils/guichets.js";
import Rail from "./components/Rail.jsx";
import Billet from "./components/Billet.jsx";
import Formulaire from "./components/Formulaire.jsx";
import Releve from "./components/Releve.jsx";
import Message from "./components/Message.jsx";

export default function App() {
  const d = useDirham();
  const [guichet, setGuichet] = useState("payer");
  return (
    <div className="page">
      <Rail guichet={guichet} onChoisir={setGuichet} compte={d.compte} onConnecter={d.connecter} />
      <main>
        <Billet compte={d.compte} etat={d.etat} onAjouter={d.ajouterToken} />
        <div className="comptoir">
          <Formulaire key={guichet} {...GUICHETS[guichet]} onEnvoyer={d[guichet]} />
          <Releve releve={d.releve} compte={d.compte} />
        </div>
      </main>
      <Message message={d.message} />
    </div>
  );
}
