// Mercado Pago Integration for ASCOM Traz
// This file contains the integration logic for payments

export const mercadoPagoConfig = {
  public_key: 'APP_USR-682a555f-c13a-400c-b4ac-9dac45ad6f8a',
  access_token: 'APP_USR-80132460861',
  client_id: '8013246086146161',
  client_secret: 'EErc0xgTK6vZQsyzkOIK',
};

export interface PaymentData {
  amount: number;
  description: string;
  payer_email: string;
  payment_method: 'card' | 'pix';
  ride_id: string;
}

export interface WithdrawalData {
  amount: number;
  pix_key: string;
  user_id: string;
}

export const mercadoPagoService = {
  async createPayment(paymentData: PaymentData) {
    try {
      const response = await fetch('https://api.mercadopago.com/v1/payments', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${mercadoPagoConfig.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transaction_amount: paymentData.amount,
          description: paymentData.description,
          payment_method_id: paymentData.payment_method === 'pix' ? 'pix' : 'visa',
          payer: {
            email: paymentData.payer_email,
          },
          external_reference: paymentData.ride_id,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Erro no pagamento');
      }

      return data;
    } catch (error) {
      console.error('Payment error:', error);
      throw error;
    }
  },

  async createPixPayment(paymentData: PaymentData) {
    try {
      const response = await fetch('https://api.mercadopago.com/v1/payments', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${mercadoPagoConfig.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transaction_amount: paymentData.amount,
          description: paymentData.description,
          payment_method_id: 'pix',
          payer: {
            email: paymentData.payer_email,
          },
          external_reference: paymentData.ride_id,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Erro ao gerar PIX');
      }

      return {
        qr_code: data.point_of_interaction?.transaction_data?.qr_code,
        qr_code_base64: data.point_of_interaction?.transaction_data?.qr_code_base64,
        payment_id: data.id,
      };
    } catch (error) {
      console.error('PIX payment error:', error);
      throw error;
    }
  },

  async processWithdrawal(withdrawalData: WithdrawalData) {
    try {
      // This would integrate with Mercado Pago's money transfer API
      // For now, we'll simulate the process
      const response = await fetch('https://api.mercadopago.com/v1/money_requests', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${mercadoPagoConfig.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: withdrawalData.amount,
          currency_id: 'BRL',
          receiver: {
            type: 'pix',
            key: withdrawalData.pix_key,
          },
          external_reference: withdrawalData.user_id,
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao processar saque');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Withdrawal error:', error);
      throw error;
    }
  },

  async splitPayment(totalAmount: number, commissionRate: number) {
    const commission = (totalAmount * commissionRate) / 100;
    const driverAmount = totalAmount - commission;

    return {
      total: totalAmount,
      commission,
      driver_amount: driverAmount,
    };
  },
};