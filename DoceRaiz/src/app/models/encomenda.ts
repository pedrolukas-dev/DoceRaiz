export type StatusEncomenda =
	| 'PENDENTE'
	| 'EM_ANALISE'
	| 'CONFIRMADO'
	| 'EM_PRODUCAO'
	| 'PRONTO_PARA_RETIRADA'
	| 'CONCLUIDO'
	| 'CANCELADO';

export interface ItemEncomendaRequest {
	produtoId: number;
	quantidade: number;
}

export interface EncomendaRequest {
	clienteId: number;
	dataPretendida: string;
	observacoes?: string | null;
	itens: ItemEncomendaRequest[];
}

export interface ItemEncomendaResponse {
	produtoId: number;
	produtoNome: string;
	quantidade: number;
	precoUnitario: number;
	subtotal: number;
}

export interface EncomendaResponse {
	id: number;
	clienteId: number;
	clienteNome: string;
	dataSolicitacao: string;
	dataPretendida: string;
	status: StatusEncomenda;
	observacoes: string | null;
	valorTotal: number;
	itens: ItemEncomendaResponse[];
}

export interface HistoricoEncomendaResponse {
	id: number;
	encomendaId: number;
	statusAnterior: StatusEncomenda | null;
	statusNovo: StatusEncomenda;
	dataAlteracao: string;
	usuarioId: number;
	usuarioNome: string;
}
