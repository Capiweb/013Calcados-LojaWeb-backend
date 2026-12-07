/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/frete/calcular/route.ts
import { NextRequest, NextResponse } from "next/server";

// Opções padrão mockadas para fallback (formato Frenet)
const OPCOES_PADRAO = [
  {
    ServiceCode: "04510",
    ServiceDescription: "PAC",
    ShippingPrice: "15.90",
    DeliveryTime: "10",
    Carrier: "Correios",
    CarrierCode: "COR",
    Error: false,
    Msg: "",
  },
  {
    ServiceCode: "04014",
    ServiceDescription: "SEDEX",
    ShippingPrice: "25.90",
    DeliveryTime: "5",
    Carrier: "Correios",
    CarrierCode: "COR",
    Error: false,
    Msg: "",
  },
];

export async function POST(request: NextRequest) {
  // Deprecated: this endpoint is no longer used by the checkout flow.
  // Please use POST /api/shipping/calculate instead.
  return NextResponse.json(
    { error: "Endpoint deprecated. Use /api/shipping/calculate" },
    { status: 410 },
  );
}
