// La page : le hook fournit l'état et les actions, les composants affichent.
import { useCagnotte } from "./hooks/useCagnotte.js";
import EnTete from "./components/EnTete.jsx";
import Collecte from "./components/Collecte.jsx";
import FormulaireDon from "./components/FormulaireDon.jsx";
import Tresorier from "./components/Tresorier.jsx";
import Historique from "./components/Historique.jsx";
import MonCompte from "./components/MonCompte.jsx";
import Contrat from "./components/Contrat.jsx";
import Message from "./components/Message.jsx";

export default function App() {
  const c = useCagnotte();

  return (
    <div className="page">
      <EnTete compte={c.compte} reseau={c.reseau} onConnecter={c.connecter} />
      <main className="grille">
        <div className="colonne">
          <Collecte etat={c.etat} />
          <div className="duo">
            <FormulaireDon onDonner={c.donner} onCompleter={c.completer} />
            <Tresorier onVerser={c.verser} />
          </div>
          <Contrat etat={c.etat} />
        </div>
        <div className="colonne">
          <Historique historique={c.historique} compte={c.compte} />
          <MonCompte compte={c.compte} reseau={c.reseau} etat={c.etat} />
        </div>
      </main>
      <Message message={c.message} />
    </div>
  );
}
