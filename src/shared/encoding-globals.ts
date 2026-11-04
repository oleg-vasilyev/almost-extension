declare global {
  function atob(data: string): string;

  function btoa(data: string): string;

  class TextDecoder {
    public decode(input: Uint8Array): string;
  }

  class TextEncoder {
    public encode(input: string): Uint8Array;
  }
}

export {};
