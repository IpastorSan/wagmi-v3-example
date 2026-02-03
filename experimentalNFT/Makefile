-include .env
export

.PHONY: install build test deploy verify

install:
	forge soldeer install

build:
	forge build

test:
	forge test

deploy:
	forge script script/DeployExperimentalNFT.s.sol:DeployExperimentalNFT \
		--rpc-url https://sepolia.base.org \
		--broadcast \
		--private-key $(PRIVATE_KEY)

verify:
	forge verify-contract \
		--chain-id 84532 \
		--compiler-version v0.8.24 \
		--constructor-args $$(cast abi-encode "constructor(string,string,string)" "Experimental Robots" "XROBOT" "") \
		$(DEPLOYED_ADDRESS) \
		src/ExperimentalNFT.sol:ExperimentalNFT \
		--etherscan-api-key $(BASESCAN_API_KEY)