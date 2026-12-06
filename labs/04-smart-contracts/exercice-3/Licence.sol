// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Licences {
    address public editeur = msg.sender;
    uint256 public prix = 1 ether;
    uint256 public duree = 30 days;
    uint256 public recettes;
    mapping(address => uint256) public expiration;

    function estActive(address client) public view returns (bool) {
        return block.timestamp < expiration[client];
    }

    function acheter() public payable {
        require(msg.value == prix, "Prix: 1 ether exactement");
        require(!estActive(msg.sender), "Licence active renouveler");

        recettes += msg.value;
        expiration[msg.sender] = block.timestamp + duree;
    }

    function renouveler() public payable {
        require(msg.value == prix, "Prix: 1 ether exactement");
        require(estActive(msg.sender), "Licence expiree acheter");

        recettes += msg.value;
        expiration[msg.sender] += duree;
    }

    function retirer() public {
        require(msg.sender == editeur, "Reserve a l'editeur");
        require(recettes > 0, "Aucune recette");

        uint256 montant = recettes;
        recettes = 0;

        (bool ok, ) = editeur.call{value: montant}("");
        require(ok, "Retrait echoue");
    }
}