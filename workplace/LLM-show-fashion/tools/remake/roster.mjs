import {characters} from '../fashion-character.mjs';

const addedCharacters = [
  {id:'kimi', name:'Kimi'},
  {id:'seed', name:'Seed'},
  {id:'mistral', name:'Mistral'},
  {id:'llama', name:'Llama'},
  {id:'minimax', name:'MiniMax'},
  {id:'hunyuan', name:'腾讯混元'},
].map(character => ({...character, authoredFromReference:true}));

export const remakeCharacters = [...characters, ...addedCharacters];
