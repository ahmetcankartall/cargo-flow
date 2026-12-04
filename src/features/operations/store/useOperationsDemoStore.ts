import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import type { ApiOperationDetail, UpdateOperationPayload } from '../types'
import {
  createDemoOperationFromPayload,
  createDemoOperations,
} from '../mockData'

interface OperationsDemoStore {
  operations: ApiOperationDetail[]
  isDemoMode: boolean
  setDemoMode: (isDemoMode: boolean) => void
  createOperation: (payload: UpdateOperationPayload) => ApiOperationDetail
  updateOperation: (id: string, payload: UpdateOperationPayload) => void
  deleteOperation: (id: string) => void
  resetOperations: () => void
}

interface PersistedOperationsDemoState {
  operations: ApiOperationDetail[]
}

export const useOperationsDemoStore = create<OperationsDemoStore>()(
  persist<
    OperationsDemoStore,
    [],
    [],
    PersistedOperationsDemoState
  >(
    (set, get) => ({
      operations: createDemoOperations(),
      isDemoMode: false,
      setDemoMode: (isDemoMode) => set({ isDemoMode }),
      createOperation: (payload) => {
        const id = `demo-operation-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}`
        const operation = createDemoOperationFromPayload(id, payload)

        set((state) => ({
          operations: [operation, ...state.operations],
        }))

        return operation
      },
      updateOperation: (id, payload) => {
        const current = get().operations.find(
          (operation) => operation.id === id,
        )

        if (!current) {
          throw new Error('Düzenlenecek demo operasyon bulunamadı.')
        }

        const updated = createDemoOperationFromPayload(
          id,
          payload,
          current,
        )

        set((state) => ({
          operations: state.operations.map((operation) =>
            operation.id === id ? updated : operation,
          ),
        }))
      },
      deleteOperation: (id) => {
        set((state) => ({
          operations: state.operations.filter(
            (operation) => operation.id !== id,
          ),
        }))
      },
      resetOperations: () =>
        set({ operations: createDemoOperations() }),
    }),
    {
      name: 'cargo-flow-operations-demo',
      version: 1,
      partialize: (state) => ({
        operations: state.operations,
      }),
    },
  ),
)
