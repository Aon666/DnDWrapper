import {SpellClient} from './dndapiclient'

const client = new SpellClient();

async function main() {

    const fullSpell = await client.getSpell('acid-arrow')
    
    console.log(fullSpell);

}

main()



