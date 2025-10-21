'use client';

import { useEffect, useState } from "react";
import Image from 'next/image';
import { PokemonDetail } from "@/type/pokemon";
import { PokemonApi } from "@/lib/pokemonApi";

interface PokemonCardProps {
    name: string;
    url: string;
}

const typeColors: Record<string, string> = {
  normal: 'bg-gray-400',
  fire: 'bg-orange-500',
  water: 'bg-blue-500',
  electric: 'bg-yellow-400',
  grass: 'bg-green-500',
  ice: 'bg-cyan-300',
  fighting: 'bg-red-700',
  poison: 'bg-purple-500',
  ground: 'bg-yellow-600',
  flying: 'bg-indigo-400',
  psychic: 'bg-pink-500',
  bug: 'bg-lime-500',
  rock: 'bg-yellow-700',
  ghost: 'bg-purple-700',
  dragon: 'bg-indigo-700',
  dark: 'bg-gray-700',
  steel: 'bg-gray-500',
  fairy: 'bg-pink-300',
}

export const PokemonCard = ({name, url}: PokemonCardProps) => {
    const [pokemon, setPokemon] = useState<PokemonDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const fetchPokemonDetail = async () => {
            try {
                const data = await PokemonApi.getPokemonDetail(name);
                setPokemon(data);
            }catch (error) {
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchPokemonDetail();
    }, [name]);

    if (loading) {
        return (
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-4">
            <div className="animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-1/3 mb-3"></div>
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
        </div>
        );
    }

    if (error || !pokemon) {
        return null;
    }

    const imageUrl = 
    pokemon.sprites.other['official-artwork'].front_default || 
    pokemon.sprites.front_default || 
    '/placeholder-pokemon.png';

    return (
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-4 hover:shadow-lg transition-shadow">
            {/* ポケモン名 */}
            <h3 className="text-xl font-bold text-gray-900 capitalize mb-2">{pokemon.name}</h3>
            {/* ポケモンIDとタイプ */}
            <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-500">
                    ID: {pokemon.id.toString().padStart(3, '0')}
                </span>
                <div className="flex gap-2">
                    {pokemon.types.map((type) => (
                        <span 
                        key={type.type.name}
                        className={`${
                            typeColors[type.type.name] || 'bg-gray-400'
                            } text-white px-2 py-1 rounded-full text-xs font-medium`}
                        >
                            {type.type.name}
                        </span>
                    ))}
                </div>
            </div>
            {/* ポケモン画像 */}
            <div className="relative w-full h-32 mb-4">
                <Image 
                src={imageUrl}
                alt={pokemon.name}
                fill
                className="object-contain"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
            </div>

            {/* ポケモンのステータス */}
            <p className="text-gray-700 text-sm leading-relaxed">
                これは{pokemon.name}の詳細情報です。高さ{(pokemon.height / 10).toFixed(1)}m, 重さ{(pokemon.weight / 10).toFixed(1)}kgです。
                {pokemon.types.length >1
                ? `${pokemon.types.map((type) => type.type.name).join(', ')}タイプです。`
                : `${pokemon.types[0].type.name}タイプです。`
                }
            </p>

            {/* 基本情報　*/}
            <div className="flex justify-between text-xs text-gray-500 mt-4 pt-3 border-t">
                <span>高さ: {(pokemon.height / 10).toFixed(1)}m</span>
                <span>重さ: {(pokemon.weight / 10).toFixed(1)}kg</span>
            </div>

        </div>

            


    );
};

