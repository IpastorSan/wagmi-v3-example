// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "@openzeppelin/token/ERC721/ERC721.sol";
import {ERC721Enumerable} from "@openzeppelin/token/ERC721/extensions/ERC721Enumerable.sol";
import {Ownable} from "@openzeppelin/access/Ownable.sol";
import {Base64} from "@openzeppelin/utils/Base64.sol";
import {Strings} from "@openzeppelin/utils/Strings.sol";

/**
 * @title ExperimentalNFT
 * @notice Simple ERC-721 contract for testing wagmi v3 write flows.
 * @dev Free mint with fully on-chain metadata. Uses RoboHash for unique robot avatars.
 */
contract ExperimentalNFT is ERC721, ERC721Enumerable, Ownable {
    using Strings for uint256;
    using Strings for address;

    uint256 private _nextTokenId;
    string private _imageBaseURI;

    constructor(
        string memory name,
        string memory symbol,
        string memory imageBaseURI
    ) ERC721(name, symbol) Ownable(msg.sender) {
        _imageBaseURI = imageBaseURI;
    }

    /**
     * @notice Mint a new NFT to the specified address (free)
     * @param to The address to mint the NFT to
     * @return tokenId The ID of the newly minted token
     */
    function mint(address to) public returns (uint256) {
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        return tokenId;
    }

    /**
     * @notice Mint a new NFT to the caller (free)
     * @return tokenId The ID of the newly minted token
     */
    function mintToSelf() public returns (uint256) {
        return mint(msg.sender);
    }

    /**
     * @notice Update the image base URI
     * @param imageBaseURI The new image base URI (e.g., "https://robohash.org/")
     */
    function setImageBaseURI(string memory imageBaseURI) public onlyOwner {
        _imageBaseURI = imageBaseURI;
    }

    /**
     * @notice Get the total number of tokens minted
     * @return The total supply
     */
    function totalMinted() public view returns (uint256) {
        return _nextTokenId;
    }

    /**
     * @notice Generate fully on-chain metadata for a token
     * @param tokenId The token ID
     * @return The token URI as a data:application/json;base64 string
     */
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);

        // Get the owner address for unique image generation
        address owner = ownerOf(tokenId);

        // Create unique seed combining token ID and owner for RoboHash
        string memory imageSeed = string(
            abi.encodePacked(
                block.chainid.toString(),
                "-",
                tokenId.toString(),
                "-",
                Strings.toHexString(uint160(owner), 20)
            )
        );

        // Build the image URL (RoboHash generates unique robots from any string)
        string memory imageURI = string(
            abi.encodePacked(_imageBaseURI, imageSeed)
        );

        // Build JSON metadata
        string memory json = string(
            abi.encodePacked(
                '{"name":"Experimental Robot #',
                tokenId.toString(),
                '","description":"A unique robot minted on Base Sepolia for wagmi v3 testing.","image":"',
                imageURI,
                '","attributes":[{"trait_type":"Token ID","value":"',
                tokenId.toString(),
                '"},{"trait_type":"Chain","value":"Base Sepolia"},{"trait_type":"Minted By","display_type":"address","value":"',
                Strings.toHexString(uint160(owner), 20),
                '"}]}'
            )
        );

        // Encode as base64 data URI
        return string(
            abi.encodePacked(
                "data:application/json;base64,",
                Base64.encode(bytes(json))
            )
        );
    }

    // Required overrides for ERC721Enumerable
    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal override(ERC721, ERC721Enumerable) returns (address) {
        return super._update(to, tokenId, auth);
    }

    function _increaseBalance(
        address account,
        uint128 value
    ) internal override(ERC721, ERC721Enumerable) {
        super._increaseBalance(account, value);
    }

    function supportsInterface(
        bytes4 interfaceId
    ) public view override(ERC721, ERC721Enumerable) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
