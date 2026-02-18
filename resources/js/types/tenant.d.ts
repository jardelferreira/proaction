export type Tenant = {
  id: number
  name: string
  legal_name: string
  domain: string
  document_type: 'cpf' | 'cnpj'
  document_number: string
  phone: string
  email: string
}