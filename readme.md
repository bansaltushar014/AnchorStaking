
## To build
- anchor build --program-name program1
- anchor build --program-name program2
- anchor build --program-name program3
- anchor build --program-name program4

## To deploy
- anchor deploy --program-name program1
- anchor deploy --program-name program2
- anchor deploy --program-name program3
- anchor deploy --program-name program4

## To deploy on localnet 
- run `solana-test-validator`
- update `Anchor.toml` with `[provider] \n cluster = "Localnet"`
- anchor deploy --program-name program1
- anchor deploy --program-name program2

## To run client code
- cd client
- node ./client/program1Interactions.js 
- node ./client/program2Interactions.js 
- node ./client/program3Interactions.js 