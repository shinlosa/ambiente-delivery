import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { ClienteService } from '../../../core/services/cliente.service';
import { PedidoService } from '../../../core/services/pedido.service';
import { Cliente } from '../../../core/models/cliente.model';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-pedido-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './pedido-create.component.html',
  styleUrls: ['./pedido-create.component.scss']
})
export class PedidoCreateComponent implements OnInit {
  pedidoForm!: FormGroup;
  clienteAtual?: Cliente;
  carregando: boolean = true;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private clienteService: ClienteService,
    private pedidoService: PedidoService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.carregarDados();
  }

  carregarDados(): void {
    this.carregando = true;
    // Cliente logado: buscar dados detalhados para endereço
    const userId = this.auth.user?.id;
    if (userId) {
      this.clienteService.getClienteById(userId).subscribe(c => {
        this.clienteAtual = c;
        this.carregando = false;
      });
    } else {
      this.carregando = false;
    }
  }

  initForm(): void {
    this.pedidoForm = this.fb.group({
      itens: this.fb.array([])
    });

    // Adicionar um item inicial
    this.adicionarItem();
  }

  get itens(): FormArray {
    return this.pedidoForm.get('itens') as FormArray;
  }

  criarItemFormGroup(): FormGroup {
    return this.fb.group({
      descricao: ['', [Validators.required, Validators.minLength(3)]],
      quantidade: [1, [Validators.required, Validators.min(1)]],
      preco: [0, [Validators.required, Validators.min(0.01)]]
    });
  }

  adicionarItem(): void {
    this.itens.push(this.criarItemFormGroup());
  }

  removerItem(index: number): void {
    if (this.itens.length > 1) {
      this.itens.removeAt(index);
    }
  }

  calcularTotalItem(index: number): number {
    const item = this.itens.at(index);
    const quantidade = item.get('quantidade')?.value || 0;
    const preco = item.get('preco')?.value || 0;
    return quantidade * preco;
  }

  calcularTotalPedido(): number {
    let total = 0;
    for (let i = 0; i < this.itens.length; i++) {
      total += this.calcularTotalItem(i);
    }
    return total;
  }

  finalizarPedido(): void {
    if (this.pedidoForm.valid) {
      const formValue = this.pedidoForm.value;
      const novoPedido = {
        clienteId: this.clienteAtual?.id || this.auth.user?.id || 0,
        clienteNome: this.clienteAtual?.nome || this.auth.user?.name || 'Cliente',
        itens: formValue.itens,
        status: 'pendente' as const,
        total: this.calcularTotalPedido(),
        enderecoEntrega: this.clienteAtual?.endereco || ''
      };

      this.pedidoService.criarPedido(novoPedido).subscribe({
        next: (pedido) => {
          alert(`Pedido #${pedido.id} criado com sucesso!\nTotal: R$ ${pedido.total.toFixed(2)}\n\nRedirecionando para Meus Pedidos...`);
          this.router.navigate(['/meus-pedidos']);
        },
        error: () => {
          alert('Erro ao criar pedido. Tente novamente.');
        }
      });
    } else {
      // Marcar todos os campos como touched para mostrar erros
      Object.keys(this.pedidoForm.controls).forEach(key => {
        this.pedidoForm.get(key)?.markAsTouched();
      });
      
      this.itens.controls.forEach((item) => {
        Object.keys((item as FormGroup).controls).forEach(key => {
          item.get(key)?.markAsTouched();
        });
      });
      
      alert('Por favor, preencha todos os campos obrigatórios corretamente.');
    }
  }

  // Helpers para validação
  campoInvalido(campo: string): boolean {
    const control = this.pedidoForm.get(campo);
    return !!(control && control.invalid && control.touched);
  }

  itemCampoInvalido(index: number, campo: string): boolean {
    const control = this.itens.at(index).get(campo);
    return !!(control && control.invalid && control.touched);
  }
}
