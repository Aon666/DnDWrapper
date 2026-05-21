interface ApiReference<T> {
    index: string;
    name: string;
    url: string;
}

interface DamageType {
    index: string;
    name: string;
    desc: string[];
    updated_at: string;
}

interface SpellDamage {
    damage_type: DamageType;
    damage_at_slot_level: string[];
}

export interface Spell {
    index: string
    name: string
    desc: string
    higher_level: string
    range: string
    component: []
    material: string
    ritual: boolean
    duration: string
    concentration: boolean
    casting_time: string
    level: number
    attack_type?: string
    damage: SpellDamage
    school: string
    classes: []
    subclasses: []
    url: string
    updated_at: string
}

export interface ApiResponse<T> {
    count: number;
    results: Spell[];
}

type MaybeHydrated<T> = ApiReference<T> | T;

class DndApiClient{

    private baseUrl = 'https://www.dnd5eapi.co/api/'

    protected async getResource<T>(endpoint: string) : Promise<T> {
        console.log(`Fetch ${this.baseUrl}${endpoint}`)
        const response = await fetch(`${this.baseUrl}${endpoint}`);
        if(!response.ok){
            throw new Error(`Fetch failed: ${response.statusText}`);
        }
        return response.json() as Promise<T>;
    }

    public isHydrated<T>(obj: MaybeHydrated<T>): obj is T {
        return 'updated_at' in (obj as any);
    }

    public async hydrate<T>(ref: ApiReference<T>): Promise<T> {
        const response =  await fetch(`https://www.dnd5eapi.co${ref.url}`);
        return response.json() as Promise<T>;
    }

    public isReference<T>(data: any): data is ApiReference<T> {
        return (data && typeof data.url == 'string' && typeof data.index == 'string' && typeof data.name == 'string');
    }
}

export class SpellClient extends DndApiClient {

    async getSpell(name: string): Promise<Spell> {
        let spell = this.getResource<Spell>(`spells/${name}`);
        if(!this.isHydrated((await spell).damage.damage_type)){
            let out = (await spell).damage.damage_type;
            if(this.isReference<DamageType>(out)){
                let result = await this.hydrate<DamageType>(out);
                (await spell).damage.damage_type = result;
            }
        }
        
        return spell;
    }

    async getAllSpells() : Promise<ApiResponse<Spell>> {
        return this.getResource<ApiResponse<Spell>>(`spells`);        
    }
}