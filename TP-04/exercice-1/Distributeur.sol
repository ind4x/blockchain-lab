// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Distributeur {
    address public gerant = msg.sender;
    uint private prix;
    uint private ventes;

    function setPrix(uint newPrix) public {
        require(msg.sender == gerant, "Gerant seulement");
        prix = newPrix;
    }

    function getPrix() public view returns (uint) {
        return prix;
    } 

    function acheter() external payable {
        require(prix > 0, "Prix non defini");
        require(msg.value >= prix, "Montant insuffisant");

        ventes++;

        if (msg.value > prix) {
            uint256 reste = msg.value - prix;
            (bool rembOk, ) = msg.sender.call{value: reste}("");
            require(rembOk, "Remboursement echoue");
        }
    }    

    function getRecettes() public view returns (uint) {
        return ventes * prix;
    }

    function retirer() external payable  {
        require(msg.sender == gerant, "gerant seulement");
        (bool success, ) = gerant.call{value: address(this).balance}("");
        require(success, "Transfer annule");
    }

}
