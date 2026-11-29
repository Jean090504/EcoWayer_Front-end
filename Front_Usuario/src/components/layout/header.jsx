
import { useEffect, useRef, useState } from "react";
import { Search, MapPin, Mail, Wallet, MessageSquare, ChevronDown, Bell, Award, Medal, Settings, LogOut, Menu, X } from "lucide-react";
import ItemNavegacao from "../ui/itemNavegacao.jsx";
import BotaoHeader from "../ui/botao.jsx";
import ListaPesquisavel from "../ui/ListaPesquisavel.jsx";
import { urlImagem } from "../../services/api.js";

// ---------------------------------------------------------------------------
//                              Constantes
// ---------------------------------------------------------------------------
const IBGE_API = "https://servicodados.ibge.gov.br/api/v1/localidades";

const TEXTO_XS = "text-[length:clamp(11px,0.82vw,12px)]";
const TEXTO_SM = "text-[length:clamp(12px,0.92vw,14px)]";

const ICONE_NAV =
    "h-[clamp(17px,1.32vw,20px)] w-[clamp(17px,1.32vw,20px)]";

// Espaçamentos
const GAP_GRUPOS = "gap-[clamp(10px,1.1vw,18px)]";
const GAP_NAV = "gap-[clamp(10px,1.15vw,18px)]";
const GAP_ITEM = "gap-[clamp(7px,0.7vw,11px)]";

const OPCOES_PERFIL = [
    { tela: "pedidos", texto: "Compras e vendas", Icone: Wallet },
    { tela: "notificacoes", texto: "Notificações", Icone: Bell },
    { tela: "insignias", texto: "Insígnias", Icone: Award },
    { tela: "pontosBeneficios", texto: "Pontos e Benefícios", Icone: Medal },
    { tela: "configuracoesPerfil", texto: "Configurações", Icone: Settings },
];

// ---------------------------------------------------------------------------
//   Props recebidas do App:
//     usuario             -> dados do usuário logado (ou null)
//     onAbrirLogin        -> abre o card de login
//     onAbrirCriarConta   -> abre o fluxo de cadastro
//     onAbrirNovoAnuncio  -> abre o fluxo de novo anúncio
//     onNavegar           -> troca a tela ativa
// ---------------------------------------------------------------------------
export default function Header({
    usuario,
    onAbrirLogin,
    onAbrirCriarConta,
    onAbrirNovoAnuncio,
    onNavegar,
    onSair,
    busca = "",
    onBuscar,
    onLocalizacaoAlterada
}) {
    // -----------------------------------------------------------------------
    //                         Estados: interface
    // -----------------------------------------------------------------------
    const [mostrarFiltro, setMostrarFiltro] = useState(false);
    const [menuPerfil, setMenuPerfil] = useState(false);
    const [menuMobile, setMenuMobile] = useState(false);
    const [confirmarSaida, setConfirmarSaida] = useState(false);
    const [fotoComErro, setFotoComErro] = useState(null);
    const fotoPerfil = typeof usuario?.foto === "string"
        ? urlImagem(usuario.foto)
        : urlImagem(usuario?.foto?.url || usuario?.imagem?.url || usuario?.foto?.foto_url || "");
    const perfilRef = useRef(null);
    const botaoPerfilRef = useRef(null);

    useEffect(() => { setMenuPerfil(false); setMenuMobile(false); }, [usuario?.id]);

    useEffect(() => {
        if (!menuPerfil) return;
        const fora = evento => { if (!perfilRef.current?.contains(evento.target)) setMenuPerfil(false); };
        const teclado = evento => {
            if (evento.key === "Escape") { setMenuPerfil(false); botaoPerfilRef.current?.focus(); }
        };
        document.addEventListener("pointerdown", fora);
        document.addEventListener("keydown", teclado);
        return () => { document.removeEventListener("pointerdown", fora); document.removeEventListener("keydown", teclado); };
    }, [menuPerfil]);

    // -----------------------------------------------------------------------
    //                         Estados: estados (UF)
    // -----------------------------------------------------------------------
    const [estados, setEstados] = useState([]);
    const [ufSelecionada, setUfSelecionada] = useState("");
    const [carregandoEstados, setCarregandoEstados] = useState(false);
    const [erroEstados, setErroEstados] = useState(false);

    // -----------------------------------------------------------------------
    //                        Estados: cidades
    // -----------------------------------------------------------------------
    const [cidades, setCidades] = useState([]);
    const [cidadeSelecionada, setCidadeSelecionada] = useState("");
    const [carregandoCidades, setCarregandoCidades] = useState(false);
    const [erroCidades, setErroCidades] = useState(false);

    // -----------------------------------------------------------------------
    //                             Efeitos
    // -----------------------------------------------------------------------

    // Busca os estados ao montar o header
    useEffect(() => {
        const controller = new AbortController();

        async function buscarEstados() {
            setCarregandoEstados(true);
            setErroEstados(false);

            try {
                const resposta = await fetch(`${IBGE_API}/estados?orderBy=nome`, {
                    signal: controller.signal,
                });

                if (!resposta.ok) {
                    throw new Error("Não foi possível carregar os estados.");
                }

                setEstados(await resposta.json());
            } catch (erro) {
                if (erro.name !== "AbortError") {
                    console.error("Erro ao buscar estados:", erro);
                    setErroEstados(true);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCarregandoEstados(false);
                }
            }
        }

        buscarEstados();
        return () => controller.abort();
    }, []);

    // Busca as cidades sempre que o estado muda
    useEffect(() => {
        if (!ufSelecionada) {
            setCidades([]);
            setCidadeSelecionada("");
            setErroCidades(false);
            return;
        }

        const controller = new AbortController();

        async function buscarCidades() {
            setCarregandoCidades(true);
            setErroCidades(false);
            setCidades([]);

            try {
                const resposta = await fetch(
                    `${IBGE_API}/estados/${ufSelecionada}/municipios?orderBy=nome`,
                    { signal: controller.signal }
                );

                if (!resposta.ok) {
                    throw new Error("Não foi possível carregar as cidades.");
                }

                setCidades(await resposta.json());
            } catch (erro) {
                if (erro.name !== "AbortError") {
                    console.error("Erro ao buscar cidades:", erro);
                    setErroCidades(true);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCarregandoCidades(false);
                }
            }
        }

        buscarCidades();
        return () => controller.abort();
    }, [ufSelecionada]);

    // -----------------------------------------------------------------------
    //                                 Funções
    // -----------------------------------------------------------------------
    function selecionarEstado(id) {
        setUfSelecionada(id);
        setCidadeSelecionada("");
        const estado = estados.find(item => String(item.id) === String(id));
        onLocalizacaoAlterada?.({ uf: estado?.sigla || "", cidade: "" });
    }

    function selecionarCidade(id) {
        setCidadeSelecionada(id);
        const cidade = cidades.find(item => String(item.id) === String(id));
        const estado = estados.find(item => String(item.id) === String(ufSelecionada));
        onLocalizacaoAlterada?.({ uf: estado?.sigla || "", cidade: cidade?.nome || "" });
    }

    function limparLocalizacao() {
        setUfSelecionada("");
        setCidadeSelecionada("");
        setCidades([]);
        onLocalizacaoAlterada?.({ uf: "", cidade: "" });
    }

    // -----------------------------------------------------------------------
    //                                 Tela
    // -----------------------------------------------------------------------
    return (
        <header className="relative h-auto min-h-[76px] w-full border-b border-gray-200 bg-white lg:h-[clamp(88px,7.67vw,116px)]">

            {/* Contêiner principal */}
            <div
                className={`mx-auto flex min-h-[76px] w-full flex-wrap items-center ${GAP_GRUPOS} px-4 py-3 sm:px-6 lg:h-full lg:flex-nowrap lg:px-[clamp(24px,2.5vw,40px)] lg:py-0`}
            >

                {/* Logo */}
                <button type="button" aria-label="Ecomarket — voltar ao início" onClick={() => { setMenuPerfil(false); setMostrarFiltro(false); onNavegar?.("home"); }} className="flex shrink-0 items-center rounded-md focus-visible:outline-2 focus-visible:outline-[#724BC2]">
                    <p className="whitespace-nowrap font-bold leading-none text-[clamp(25px,2vw,32px)] text-[#4CAF50]">
                        Eco<span className="text-[#724BC2]">market</span>
                    </p>
                </button>

                {/* Campo de pesquisa */}
                <div className="relative order-3 flex h-10 min-w-[min(100%,180px)] basis-full flex-1 items-center rounded-xl border border-gray-200 bg-white px-3 shadow-sm sm:order-none sm:basis-auto lg:h-[clamp(30px,3.2vw,48px)] lg:px-[clamp(10px,0.88vw,16px)]">

                    <input
                        type="text"
                        value={busca}
                        onChange={event => onBuscar?.(event.target.value)}
                        onKeyDown={event => { if (event.key === "Enter") onNavegar?.("home"); }}
                        aria-label="Buscar anúncios"
                        placeholder="Buscar anúncios..."
                        className={`min-w-0 flex-1 ${TEXTO_SM} text-gray-700 outline-none placeholder:text-gray-400`}
                    />

                    {/* Lupa de pesquisa */}
                    <Search
                        className="ml-3 h-[clamp(16px,1.17vw,19px)] w-[clamp(16px,1.17vw,19px)] shrink-0 text-[#8C8C8C]"
                    />

                    <div className="ml-3 flex h-[clamp(24px,2.05vw,32px)] shrink-0 items-center border-l border-gray-200 pl-2">

                        {/* Botão do filtro */}
                        <button
                            type="button"
                            aria-label="Filtros de localização"
                            aria-expanded={mostrarFiltro}
                            onClick={() => setMostrarFiltro(!mostrarFiltro)}
                            className="flex items-center justify-center rounded-md p-1 transition hover:bg-gray-100"
                        >
                            <MapPin className={`${ICONE_NAV} object-contain text-[#8C8C8C]`} />
                        </button>
                    </div>

                    {/* Menu suspenso de localização */}
                    {mostrarFiltro && (
                        <div className="absolute right-0 top-full z-50 mt-3 w-[min(360px,calc(100vw-24px))] rounded-2xl border border-[#E7E0EE] bg-white p-5 shadow-[0_18px_50px_rgba(39,22,54,0.18)]">

                            <div className="mb-3 flex items-center justify-between">
                                <h3 className="text-base font-bold text-[#302838]">
                                    Filtrar localização
                                </h3>

                                <BotaoHeader
                                    onClick={() => setMostrarFiltro(false)}
                                    className="text-[length:clamp(18px,1.32vw,22px)] text-gray-400 transition hover:text-gray-700"
                                    aria-label="Fechar filtro"
                                >
                                    ×
                                </BotaoHeader>
                            </div>

                            <p className="mb-4 text-xs leading-relaxed text-[#796D85]">Busque um estado e, se quiser, escolha uma cidade para ver anúncios da região.</p>
                            <ListaPesquisavel titulo="Estado (UF)" opcoes={estados.map(estado => ({ valor: estado.id, nome: `${estado.nome} (${estado.sigla})` }))} valor={ufSelecionada} onSelecionar={selecionarEstado} placeholder={carregandoEstados ? "Carregando estados..." : erroEstados ? "Não foi possível carregar" : "Pesquisar estado..."} desabilitado={carregandoEstados || erroEstados} />
                            <div className="mt-4"><ListaPesquisavel titulo="Cidade" opcoes={cidades.map(cidade => ({ valor: cidade.id, nome: cidade.nome }))} valor={cidadeSelecionada} onSelecionar={selecionarCidade} placeholder={!ufSelecionada ? "Escolha um estado primeiro" : carregandoCidades ? "Carregando cidades..." : erroCidades ? "Não foi possível carregar" : "Pesquisar cidade..."} desabilitado={!ufSelecionada || carregandoCidades || erroCidades} /></div>

                            {/* Limpar filtros */}
                            <button
                                type="button"
                                onClick={limparLocalizacao}
                                className="mt-5 w-full rounded-xl border border-[#DAD1E5] py-2.5 text-sm font-semibold text-[#5D3B9D] transition hover:bg-[#F5F0FB]"
                            >
                                Limpar localização
                            </button>
                        </div>
                    )}
                </div>

                {/* Navegação */}
                <nav
                    className={`hidden min-w-0 flex-1 flex-wrap items-center justify-end ${GAP_NAV} text-[length:clamp(11px,0.9vw,14px)] lg:flex [&_svg]:!h-[clamp(17px,1.32vw,20px)] [&_svg]:!w-[clamp(17px,1.32vw,20px)]`}
                >
                    <ItemNavegacao Icone={Mail} texto="Meus anúncios" onClick={() => onNavegar?.("perfil")} />
                    <ItemNavegacao Icone={Wallet} texto="Carteira" onClick={() => onNavegar?.("minhaCarteira")} />
                    <ItemNavegacao Icone={MessageSquare} texto="Chat" onClick={() => onNavegar?.("chat")} />
                </nav>

                {/* Renderização condicional: usuário logado ou deslogado */}
                {usuario ? (
                    <div className={`hidden shrink-0 items-center ${GAP_ITEM} lg:flex`}>

                        {/* Perfil do usuário */}
                        <div ref={perfilRef} className="relative" onBlur={evento => { if (!evento.currentTarget.contains(evento.relatedTarget)) setMenuPerfil(false); }}>
                            <button ref={botaoPerfilRef} type="button" aria-expanded={menuPerfil} aria-controls="menu-perfil" onClick={() => setMenuPerfil(valor => !valor)} className={`flex items-center rounded-full py-1 ${GAP_ITEM} focus-visible:outline-2 focus-visible:outline-[#724BC2]`}>
                                {fotoPerfil && fotoComErro !== fotoPerfil ? <img src={fotoPerfil} onError={() => setFotoComErro(fotoPerfil)} alt="" className="h-[clamp(34px,2.5vw,40px)] w-[clamp(34px,2.5vw,40px)] rounded-full object-cover" /> : <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EEE8FA] font-bold text-[#724BC2]">{usuario.nome?.trim().charAt(0).toUpperCase()}</span>}
                                <span className={`whitespace-nowrap ${TEXTO_SM} font-semibold text-black`}>{usuario.nome}</span>
                                <ChevronDown size={16} aria-hidden="true" className={`text-gray-500 transition-transform ${menuPerfil ? 'rotate-180' : ''}`} />
                            </button>
                            {menuPerfil && <nav id="menu-perfil" aria-label="Opções do perfil" className="menu-perfil-entrada absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-gray-100 bg-white p-2 shadow-lg">
                                {OPCOES_PERFIL.map(({ tela, texto, Icone }) => (
                                    <div key={tela} className="border-b border-gray-100 pb-1 mb-1">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setMenuPerfil(false);
                                                onNavegar?.(tela);
                                            }}
                                            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-gray-700 hover:bg-purple-50 focus-visible:bg-purple-50"
                                        >
                                            <Icone size={18} aria-hidden="true" className="shrink-0" />
                                            {texto}
                                        </button>
                                    </div>
                                ))}
                                <button type="button" onClick={() => { setMenuPerfil(false); setConfirmarSaida(true); }} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50 focus-visible:bg-red-50"><LogOut size={18} aria-hidden="true" />Sair</button>
                            </nav>}
                        </div>

                        {/* Botão anunciar */}
                        <BotaoHeader
                            onClick={onAbrirNovoAnuncio}
                            className={`flex h-[clamp(34px,2.5vw,40px)] shrink-0 items-center justify-center rounded-full bg-[#724BC2] px-[clamp(18px,1.8vw,28px)] ${TEXTO_SM} font-semibold text-white transition hover:bg-purple-700`}
                        >
                            Anunciar
                        </BotaoHeader>
                    </div>
                ) : (
                    <div className={`hidden shrink-0 items-center ${GAP_ITEM} lg:flex`}>

                        {/* Botão criar conta */}
                        <BotaoHeader
                            onClick={onAbrirCriarConta}
                            className={`flex h-[clamp(34px,2.5vw,40px)] shrink-0 items-center justify-center rounded-full border border-gray-300 bg-white px-[clamp(14px,1.35vw,21px)] ${TEXTO_SM} font-semibold text-gray-700 transition-colors hover:border-green-600 hover:text-green-600`}
                        >
                            Criar Conta
                        </BotaoHeader>

                        {/* Botão logar */}
                        <BotaoHeader
                            onClick={onAbrirLogin}
                            className={`flex h-[clamp(34px,2.5vw,40px)] shrink-0 items-center justify-center rounded-full bg-[#724BC2] px-[clamp(16px,1.45vw,23px)] ${TEXTO_SM} font-semibold text-white transition hover:bg-purple-700`}
                        >
                            Logar
                        </BotaoHeader>
                    </div>
                )}

                <button type="button" aria-label={menuMobile ? "Fechar menu" : "Abrir menu"} aria-expanded={menuMobile} aria-controls="menu-mobile-site" onClick={() => setMenuMobile(v => !v)} className="ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 lg:hidden">
                    {menuMobile ? <X size={20} /> : <Menu size={20} />}
                </button>
            </div>
            {menuMobile && <nav id="menu-mobile-site" aria-label="Navegação móvel" className="absolute left-0 right-0 z-40 max-h-[calc(100dvh-5rem)] overflow-y-auto border-b border-gray-200 bg-white p-4 shadow-xl lg:hidden">
                <div className="mx-auto grid max-w-5xl gap-2 sm:grid-cols-2">
                    {[
                        ["perfil", "Meus anúncios", Mail], ["minhaCarteira", "Carteira", Wallet], ["chat", "Chat", MessageSquare],
                        ...OPCOES_PERFIL.map(({ tela, texto, Icone }) => [tela, texto, Icone]),
                    ].map(([tela, texto, Icone]) => <button key={tela} type="button" onClick={() => { setMenuMobile(false); onNavegar?.(tela); }} className="flex min-h-12 items-center gap-3 rounded-xl px-4 text-left text-sm font-medium text-gray-700 hover:bg-purple-50"><Icone size={19} className="shrink-0 text-[#724BC2]" />{texto}</button>)}
                    {usuario ? <>
                        <button type="button" onClick={() => { setMenuMobile(false); onAbrirNovoAnuncio?.(); }} className="min-h-12 rounded-xl bg-[#724BC2] px-4 text-left text-sm font-semibold text-white">Anunciar</button>
                        <button type="button" onClick={() => { setMenuMobile(false); setConfirmarSaida(true); }} className="flex min-h-12 items-center gap-3 rounded-xl px-4 text-left text-sm font-semibold text-red-600 hover:bg-red-50"><LogOut size={19} />Sair da conta</button>
                    </> : <div className="flex gap-2"><button type="button" onClick={() => { setMenuMobile(false); onAbrirCriarConta?.(); }} className="min-h-12 flex-1 rounded-xl border border-gray-300 px-4 text-sm font-semibold text-gray-700">Criar conta</button><button type="button" onClick={() => { setMenuMobile(false); onAbrirLogin?.(); }} className="min-h-12 flex-1 rounded-xl bg-[#724BC2] px-4 text-sm font-semibold text-white">Entrar</button></div>}
                </div>
            </nav>}
            {confirmarSaida && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" role="presentation" onMouseDown={evento => { if (evento.target === evento.currentTarget) setConfirmarSaida(false); }}><section role="dialog" aria-modal="true" aria-labelledby="confirmar-saida-titulo" className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"><h2 id="confirmar-saida-titulo" className="text-lg font-bold text-gray-900">Deseja sair da sua conta?</h2><p className="mt-2 text-sm text-gray-600">Voce precisara entrar novamente para acessar seus anuncios, mensagens e carteira.</p><div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setConfirmarSaida(false)} className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100">Continuar conectado</button><button type="button" onClick={() => { setConfirmarSaida(false); onSair?.(); }} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">Sair da conta</button></div></section></div>}
        </header>
    );
}
