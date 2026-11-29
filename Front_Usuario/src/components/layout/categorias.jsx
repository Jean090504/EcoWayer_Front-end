import { useId } from "react";

export default function Categorias({ categorias, selecionada, onSelecionar }) {
    const listaId = useId();
    const opcoes = [
        { id: "tudo", nome: "Tudo" },
        ...categorias,
        { id: "favoritos", nome: "Favoritos" }
    ];

    return (
        <div id={listaId} role="group" aria-label="Filtros de anúncios" className="w-full min-w-0">
            <div className="flex w-full min-w-0 snap-x snap-mandatory items-center justify-start gap-2 overflow-x-auto overscroll-x-contain py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:whitespace-normal">
                {opcoes.map(({ id, nome }) => (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={selecionada === id}
                        onClick={() => onSelecionar(id)}
                        className={`min-h-10 shrink-0 snap-start whitespace-nowrap rounded-full border px-4 py-2 text-center text-xs font-semibold leading-tight transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 sm:px-5 sm:text-sm ${selecionada === id
                            ? "border-green-700 bg-green-700 text-white shadow-sm"
                            : "border-gray-200 bg-white text-gray-600 hover:border-green-600 hover:bg-green-50 hover:text-green-700"}`}
                    >
                        {nome}
                    </button>
                ))}
            </div>
        </div>
    );
}
