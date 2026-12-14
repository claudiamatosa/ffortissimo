import { createHashRouter, Navigate } from 'react-router';
import { ComposePage } from '@/app/pages/compose/ComposePage';
import { EditPage } from '@/app/pages/edit/EditPage';
import { ImportPage } from '@/app/pages/import/ImportPage';
import { PracticePage } from '@/app/pages/practice/PracticePage';
import { ProcessingPage } from '@/app/pages/processing/ProcessingPage';
import { ReadyPage } from '@/app/pages/ready/ReadyPage';
import { SongsPage } from '@/app/pages/songs/SongsPage';
import type { Engine } from '@/core/engine/types';
import type { Library } from '@/core/project/library';
import type { SheetReader } from '@/core/sheet/types';
import { CrashPage } from './components/layout/CrashPage/CrashPage';
import { PATHS } from './paths';
import { RequireProject } from './RequireProject';
import { Root } from './Root';

/** Hash addresses, because GitHub Pages cannot send every path to the app. */
export const createRouter = (engine: Engine, library: Library, reader: SheetReader) =>
  createHashRouter([
    {
      element: <Root engine={engine} reader={reader} library={library} />,
      errorElement: <CrashPage />,
      children: [
        { path: PATHS.import, element: <ImportPage /> },
        { path: PATHS.processing, element: <ProcessingPage /> },
        { path: PATHS.songs, element: <SongsPage /> },
        {
          element: <RequireProject />,
          children: [
            { path: PATHS.ready, element: <ReadyPage /> },
            { path: PATHS.edit, element: <EditPage /> },
            { path: PATHS.compose, element: <ComposePage /> },
            { path: PATHS.practice, element: <PracticePage /> },
          ],
        },
        { path: '*', element: <Navigate to={PATHS.songs} replace /> },
      ],
    },
  ]);
