import type {SchemaTypeDefinition} from 'sanity';
import {article} from './article';
import {cv} from './cv';
import {aboutPage} from './aboutPage';
import {livrosPage} from './livrosPage';
import {futebolPage} from './futebolPage';
import {videojogosPage} from './videojogosPage';
import {viagensPage} from './viagensPage';
import {visitedPlace} from './visitedPlace';
import {stadiumVisit} from './stadiumVisit';
import {favouriteAuthor} from './favouriteAuthor';
import {homeGateway} from './homeGateway';
import {bookMeta} from './objects/bookMeta';
import {footballMeta} from './objects/footballMeta';
import {gameMeta} from './objects/gameMeta';
import {travelMeta} from './objects/travelMeta';
import {seo} from './objects/seo';

export const schemaTypes: SchemaTypeDefinition[] = [article, cv, aboutPage, livrosPage, futebolPage, videojogosPage, viagensPage, visitedPlace, stadiumVisit, favouriteAuthor, homeGateway, footballMeta, bookMeta, gameMeta, travelMeta, seo];
