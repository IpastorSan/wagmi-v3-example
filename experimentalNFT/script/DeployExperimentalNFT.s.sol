// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {ExperimentalNFT} from "../src/ExperimentalNFT.sol";

contract DeployExperimentalNFT is Script {
    function run() external returns (ExperimentalNFT) {
        // Configuration for the NFT contract
        string memory name = "Experimental Robots";
        string memory symbol = "XROBOT";
        // RoboHash generates unique robot images from any string
        string memory imageBaseURI = "https://robohash.org/";

        // Start broadcasting transactions
        vm.startBroadcast();

        ExperimentalNFT nft = new ExperimentalNFT(name, symbol, imageBaseURI);

        console.log("ExperimentalNFT deployed to:", address(nft));
        console.log("Name:", name);
        console.log("Symbol:", symbol);

        vm.stopBroadcast();

        return nft;
    }
}
