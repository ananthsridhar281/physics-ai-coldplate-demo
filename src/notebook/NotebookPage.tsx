import React, { useState } from 'react';
import { Box, Typography, Container } from '@mui/material';
import { colors } from '../theme';
import { useAppContext } from '../App';
import { generateDataset } from '../data/generateDataset';
import NotebookCell from './NotebookCell';
import Cell1DesignSpace from './cells/Cell1DesignSpace';
import Cell2Sampling from './cells/Cell2Sampling';
import Cell3Visualization from './cells/Cell3Visualization';
import Cell4Dataset from './cells/Cell4Dataset';
import Cell5Domino from './cells/Cell5Domino';
import Cell6GeoTransolver from './cells/Cell6GeoTransolver';
import Cell7Comparison from './cells/Cell7Comparison';

export default function NotebookPage() {
  const { dataset, setDataset, completedCells, markCellDone } = useAppContext();

  // Streaming states
  const [cell2Generating, setCell2Generating] = useState(false);
  const [cell4Streaming, setCell4Streaming] = useState(false);
  const [cell5Streaming, setCell5Streaming] = useState(false);
  const [cell5Submitted, setCell5Submitted] = useState(false);
  const [cell6Streaming, setCell6Streaming] = useState(false);
  const [cell6Submitted, setCell6Submitted] = useState(false);

  const isDone = (n: number) => completedCells.has(n);

  const handleCell1 = async () => {
    await new Promise(r => setTimeout(r, 300));
    markCellDone(1);
  };

  const handleCell2 = async () => {
    setCell2Generating(true);
    await new Promise(r => setTimeout(r, 1200));
    const data = generateDataset(500);
    setDataset(data);
    setCell2Generating(false);
    markCellDone(2);
  };

  const handleCell3 = async () => {
    await new Promise(r => setTimeout(r, 200));
    markCellDone(3);
  };

  const handleCell4 = async () => {
    setCell4Streaming(true);
    // Wait for streaming to finish (handled by onStreamComplete)
  };

  const handleCell4StreamComplete = () => {
    setCell4Streaming(false);
    markCellDone(4);
  };

  const handleCell5 = async () => {
    await new Promise(r => setTimeout(r, 200));
    markCellDone(5);
  };

  const handleCell5Submit = () => {
    setCell5Submitted(true);
    setCell5Streaming(true);
  };

  const handleCell5StreamComplete = () => {
    setCell5Streaming(false);
    markCellDone(5);
  };

  const handleCell6 = async () => {
    await new Promise(r => setTimeout(r, 200));
    markCellDone(6);
  };

  const handleCell6Submit = () => {
    setCell6Submitted(true);
    setCell6Streaming(true);
  };

  const handleCell6StreamComplete = () => {
    setCell6Streaming(false);
    markCellDone(6);
  };

  const handleCell7 = async () => {
    await new Promise(r => setTimeout(r, 200));
    markCellDone(7);
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: colors.bg, py: 3 }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
            <Box
              sx={{
                px: 1, py: 0.25,
                borderRadius: '4px',
                backgroundColor: `${colors.primary}22`,
                border: `1px solid ${colors.primary}44`,
              }}
            >
              <Typography sx={{ fontSize: 10, color: colors.primary, fontWeight: 600, letterSpacing: '0.05em' }}>
                PHYSICS AI WORKFLOW
              </Typography>
            </Box>
          </Box>
          <Typography variant="h4" sx={{ fontSize: 22, fontWeight: 700, color: colors.textHigh, mb: 0.5 }}>
            Cold-Plate Thermal Management
          </Typography>
          <Typography sx={{ fontSize: 13, color: colors.textLow }}>
            Conjugate Heat Transfer (CHT) — DoE → Dataset → Train → Evaluate
          </Typography>
        </Box>

        {/* Cell 1 */}
        <NotebookCell
          cellNumber={1}
          title="Phase 1: Design Space Definition"
          locked={false}
          completed={isDone(1)}
          onRun={handleCell1}
        >
          <Cell1DesignSpace completed={isDone(1)} />
        </NotebookCell>

        {/* Cell 2 */}
        <NotebookCell
          cellNumber={2}
          title="Phase 2: Latin Hypercube Sampling"
          locked={!isDone(1)}
          completed={isDone(2)}
          onRun={handleCell2}
        >
          <Cell2Sampling
            completed={isDone(2)}
            dataset={dataset}
            generating={cell2Generating}
          />
        </NotebookCell>

        {/* Cell 3 */}
        <NotebookCell
          cellNumber={3}
          title="Phase 3: Parameter Space Visualization"
          locked={!isDone(2)}
          completed={isDone(3)}
          onRun={handleCell3}
        >
          {isDone(2) && dataset ? (
            <Cell3Visualization completed={isDone(3)} dataset={dataset} />
          ) : (
            <Typography sx={{ fontSize: 13, color: colors.textLow }}>
              Generate dataset first (Cell 2).
            </Typography>
          )}
        </NotebookCell>

        {/* Cell 4 */}
        <NotebookCell
          cellNumber={4}
          title="Dataset Creation via Luminary SDK"
          locked={!isDone(3)}
          completed={isDone(4)}
          onRun={handleCell4}
        >
          <Cell4Dataset
            completed={isDone(4)}
            streaming={cell4Streaming}
            onStreamComplete={handleCell4StreamComplete}
          />
        </NotebookCell>

        {/* Cell 5 */}
        <NotebookCell
          cellNumber={5}
          title="DoMINO Model Training"
          locked={!isDone(4)}
          completed={isDone(5)}
          onRun={handleCell5}
        >
          <Cell5Domino
            completed={isDone(5)}
            streaming={cell5Streaming}
            onSubmit={handleCell5Submit}
            onStreamComplete={handleCell5StreamComplete}
          />
        </NotebookCell>

        {/* Cell 6 */}
        <NotebookCell
          cellNumber={6}
          title="GeoTransolver Model Training"
          locked={!isDone(5)}
          completed={isDone(6)}
          onRun={handleCell6}
        >
          <Cell6GeoTransolver
            completed={isDone(6)}
            streaming={cell6Streaming}
            onSubmit={handleCell6Submit}
            onStreamComplete={handleCell6StreamComplete}
          />
        </NotebookCell>

        {/* Cell 7 */}
        <NotebookCell
          cellNumber={7}
          title="Architecture Comparison"
          locked={!isDone(6)}
          completed={isDone(7)}
          onRun={handleCell7}
        >
          <Cell7Comparison completed={isDone(7)} />
        </NotebookCell>
      </Container>
    </Box>
  );
}
