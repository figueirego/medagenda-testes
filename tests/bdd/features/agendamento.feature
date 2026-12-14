# language: pt
Funcionalidade: Regras de agendamento do MedAgenda
  Como equipe de qualidade, validamos as regras de negócio do agendamento
  diretamente pela API, com cenários legíveis para o cliente.

  Esquema do Cenário: limite de 3 consultas futuras ativas (RN09)
    Dado um paciente novo sem consultas
    Quando a recepção agenda e confirma <ativas> consultas futuras com a Dra. Helena
    Então tentar agendar mais uma consulta deve ser "<resultado>"

    Exemplos:
      | ativas | resultado |
      | 2      | aceita    |
      | 3      | recusada  |

  Cenário: paciente agenda pelo portal com menos de 2 horas de antecedência (RN08)
    Dado a paciente Ana autenticada no portal
    Quando ela tenta agendar um horário livre a menos de 2 horas
    Então o sistema deve recusar o agendamento

  Cenário: paciente tenta cancelar com menos de 24 horas (RN12)
    Dado uma consulta da paciente marcada para daqui a menos de 24 horas
    Quando a paciente tenta cancelar a própria consulta
    Então o cancelamento deve ser recusado
