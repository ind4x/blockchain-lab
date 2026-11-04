// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Cagnotte {
    address public immutable tresorier;
    bool public fermee;
    bool public verse;
    mapping(address => uint256) public dons;
    uint256 public immutable objectif;

    constructor(uint256 objectifEnEther) {
        tresorier = msg.sender;
        objectif = objectifEnEther * 1 ether;
    }

    function donner() public payable {
        require(!fermee, "Cagnotte fermee");
        require(!verse, "Deja verse");
        require(msg.value > 0, "Don nul");

        uint256 donEffectif = msg.value;
        uint256 depassement = 0;

        if (address(this).balance > objectif) {
            depassement = address(this).balance - objectif;
            donEffectif = msg.value - depassement;
        }

        dons[msg.sender] += donEffectif;

        if (address(this).balance - depassement == objectif) {
            fermee = true;
        }

        if (depassement > 0) {
            (bool rembOk, ) = msg.sender.call{value: depassement}("");
            require(rembOk, "Remboursement depassement echoue");
        }
    }

    function completer() public payable {
        require(!fermee, "Cagnotte fermee");
        require(!verse, "Deja verse");

        uint256 balancePrecedente = address(this).balance - msg.value;
        uint256 montantRestant = objectif - balancePrecedente;

        require(msg.value >= montantRestant, "Montant insuffisant pour completer");

        uint256 depassement = msg.value - montantRestant;

        dons[msg.sender] += montantRestant;
        fermee = true;

        if (depassement > 0) {
            (bool rembOk, ) = msg.sender.call{value: depassement}("");
            require(rembOk, "Remboursement depassement echoue");
        }
    }

    function verser(address payable beneficiaire) public {
        require(fermee, "Objectif non atteint");
        require(msg.sender == tresorier, "Reserve au tresorier");
        require(!verse, "Deja verse");

        verse = true;

        uint256 solde = address(this).balance;
        (bool ok, ) = beneficiaire.call{value: solde}("");
        require(ok, "Echec de l'envoi");
    }

    function monDon() public view returns (uint256) {
        return dons[msg.sender];
    }
}