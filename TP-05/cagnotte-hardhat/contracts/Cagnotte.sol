// SPDX-License-Identifier: MIT
// Author: Ayoub Louja
pragma solidity ^0.8.24;

contract Cagnotte {
    address public tresorier = msg.sender;
    uint256 public objectif;
    uint256 public collecte;
    bool public fermee;
    bool public verse;
    mapping(address => uint256) public dons;

    // Événements : écrits dans les logs de la transaction, la page les relit
    // pour afficher l'historique des dons et du versement.
    event DonRecu(address indexed donateur, uint256 montant);
    event CollecteVersee(address indexed beneficiaire, uint256 montant);

    constructor(uint256 objectifEnEther) {
        objectif = objectifEnEther * 1 ether;
    }

    function donner() public payable {
        require(!fermee, "Cagnotte fermee");
        require(msg.value > 0, "Don nul");
        require(collecte + msg.value <= objectif, "Depasse l'objectif : completer");

        dons[msg.sender] = dons[msg.sender] + msg.value;
        collecte = collecte + msg.value;
        fermee = collecte == objectif;
        emit DonRecu(msg.sender, msg.value);
    }

    function completer() public payable {
        require(!fermee, "Cagnotte fermee");
        uint256 reste = objectif - collecte;
        require(msg.value > reste, "Don insuffisant : donner");

        uint256 excedent = msg.value - reste;
        dons[msg.sender] = dons[msg.sender] + reste;
        collecte = objectif;
        fermee = true;
        emit DonRecu(msg.sender, reste);

        (bool ok, ) = payable(msg.sender).call{value: excedent}("");
        require(ok, "Remboursement echoue");
    }

    function verser(address beneficiaire) public {
        require(msg.sender == tresorier, "Reserve au tresorier");
        require(fermee, "Objectif non atteint");
        require(!verse, "Deja verse");

        verse = true;
        emit CollecteVersee(beneficiaire, collecte);
        (bool ok, ) = payable(beneficiaire).call{value: collecte}("");
        require(ok, "Versement echoue");
    }
}
