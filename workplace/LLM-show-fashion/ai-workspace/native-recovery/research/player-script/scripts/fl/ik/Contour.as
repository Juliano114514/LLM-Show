package fl.ik
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.Matrix;
   import flash.geom.Point;
   import flash.net.*;
   import flash.utils.getDefinitionByName;
   
   public class Contour
   {
      
      private var m_nextContour:Contour = null;
      
      private var m_containedContour:Contour = null;
      
      private var m_dataLength:int = 0;
      
      private var m_ptCount:int = 0;
      
      private var m_ptArray:Array = null;
      
      private var m_minIndex:int = -1;
      
      private var m_maxIndex:int = -1;
      
      private var m_contourPointArray:Array = new Array();
      
      private var m_fill:Object = null;
      
      private var m_stroke:Object = null;
      
      public function Contour()
      {
         super();
      }
      
      public function getNextContour() : Contour
      {
         return this.m_nextContour;
      }
      
      public function getContainedContour() : Contour
      {
         return this.m_containedContour;
      }
      
      public function loadXML(param1:XMLList, param2:int) : *
      {
         var nContourNodes:* = undefined;
         var contourNode:XML = null;
         var interior:String = null;
         var fillSelected:String = null;
         var strokeHasSelection:String = null;
         var strokeFullySelected:String = null;
         var id:int = 0;
         var closed:Boolean = false;
         var fillList:XMLList = null;
         var nFills:int = 0;
         var strokeList:XMLList = null;
         var nStrokes:int = 0;
         var ptDataStr:String = null;
         var coordStr:Array = null;
         var ptCount:int = 0;
         var ptIndex:int = 0;
         var i:int = 0;
         var containedContourList:XMLList = null;
         var nContained:int = 0;
         var nextIndex:int = 0;
         var fillIndex:int = 0;
         var fillNode:XML = null;
         var strokeIndex:* = undefined;
         var strokeNode:XML = null;
         var x:Number = NaN;
         var y:Number = NaN;
         var pt:Point = null;
         var contourList:XMLList = param1;
         var index:int = param2;
         IKUtils.print("Contour::loadXML");
         IKUtils.incTraceIndent();
         try
         {
            nContourNodes = contourList.length();
            if(index >= nContourNodes)
            {
               IKUtils.ASSERT(false,"contour index exceeds number of contors");
               return;
            }
            contourNode = contourList[index];
            interior = contourNode.attribute("interior");
            fillSelected = contourNode.attribute("fillSelected");
            strokeHasSelection = contourNode.attribute("strokeHasSelection");
            strokeFullySelected = contourNode.attribute("strokeFullySelected");
            id = int(contourNode.attribute("id"));
            closed = Boolean(contourNode.attribute("closed"));
            fillList = contourList.child("fill");
            nFills = fillList.length();
            IKUtils.ASSERT(nFills > index,"Invalid number of fills for contour");
            if(nFills > 0)
            {
               fillIndex = index;
               if(fillIndex >= nFills)
               {
                  fillIndex = nFills - 1;
               }
               fillNode = fillList[fillIndex];
               this.m_fill = IKUtils.fillXMLToObj(fillNode);
               this.m_fill.bitmapClass = contourNode.attribute("className");
            }
            strokeList = contourList.child("stroke");
            nStrokes = strokeList.length();
            IKUtils.ASSERT(nStrokes > index,"Invalid number of strokes for contour");
            if(nStrokes > 0)
            {
               strokeIndex = index;
               if(index >= nStrokes)
               {
                  strokeIndex = nStrokes - 1;
               }
               strokeNode = strokeList[strokeIndex];
               this.m_stroke = IKUtils.strokeXMLToObj(strokeNode);
            }
            ptDataStr = contourNode.attribute("data");
            coordStr = ptDataStr.split(",");
            ptCount = coordStr.length / 2;
            this.m_dataLength = (ptCount - 1) / 3 + 1;
            this.m_ptCount = ptCount;
            this.m_ptArray = new Array();
            ptIndex = 0;
            i = 0;
            while(i < ptCount)
            {
               x = Number(coordStr[ptIndex++]);
               y = Number(coordStr[ptIndex++]);
               pt = new Point(x,y);
               this.m_ptArray.push(pt);
               i++;
            }
            containedContourList = contourNode.child("Contour");
            nContained = containedContourList.length();
            if(nContained > 0)
            {
               this.m_containedContour = new Contour();
               this.m_containedContour.loadXML(containedContourList,0);
            }
            nextIndex = index + 1;
            if(nextIndex < nContourNodes)
            {
               this.m_nextContour = new Contour();
               this.m_nextContour.loadXML(contourList,nextIndex);
            }
         }
         catch(e:Error)
         {
            IKUtils.ASSERT(false,"Exception in Contour::loadXML\n" + e);
         }
         IKUtils.decTraceIndent();
      }
      
      public function setContourPoints(param1:Array, param2:int) : int
      {
         var _loc7_:ContourPoint = null;
         var _loc8_:int = 0;
         IKUtils.ASSERT(this.m_dataLength + param2 <= param1.length,"Incorrect number of contour points");
         if(this.m_dataLength + param2 > param1.length)
         {
            return param2;
         }
         var _loc3_:int = 0;
         while(_loc3_ < this.m_dataLength)
         {
            this.m_contourPointArray.push(param1[param2++]);
            _loc3_++;
         }
         var _loc4_:int = int(this.m_contourPointArray.length);
         this.m_minIndex = 65536;
         this.m_maxIndex = -65536;
         var _loc5_:int = 0;
         while(_loc5_ < _loc4_)
         {
            _loc7_ = this.m_contourPointArray[_loc5_];
            _loc8_ = _loc7_.getIndex();
            if(_loc8_ < this.m_minIndex)
            {
               this.m_minIndex = _loc8_;
            }
            if(_loc8_ > this.m_maxIndex)
            {
               this.m_maxIndex = _loc8_;
            }
            _loc5_++;
         }
         var _loc6_:int = (this.m_maxIndex - this.m_minIndex) * 3 + 1;
         if(this.getContainedContour() != null)
         {
            param2 = this.getContainedContour().setContourPoints(param1,param2);
         }
         if(this.getNextContour() != null)
         {
            param2 = this.getNextContour().setContourPoints(param1,param2);
         }
         return param2;
      }
      
      public function countAllPoints() : int
      {
         var _loc1_:int = this.m_ptCount;
         if(this.getContainedContour() != null)
         {
            _loc1_ += this.getContainedContour().countAllPoints();
         }
         if(this.getNextContour() != null)
         {
            _loc1_ += this.getNextContour().countAllPoints();
         }
         return _loc1_;
      }
      
      public function getPoint(param1:int) : Point
      {
         var _loc2_:Point = null;
         if(param1 < this.m_ptCount)
         {
            _loc2_ = new Point();
            if(this.m_ptArray != null)
            {
               _loc2_.x = this.m_ptArray[param1].x;
               _loc2_.y = this.m_ptArray[param1].y;
            }
         }
         else
         {
            param1 -= this.m_ptCount;
            if(this.getContainedContour() != null)
            {
               _loc2_ = this.getContainedContour().getPoint(param1);
               if(_loc2_ == null)
               {
                  param1 -= this.getContainedContour().countAllPoints();
               }
            }
            if(_loc2_ == null && this.getNextContour() != null)
            {
               _loc2_ = this.getNextContour().getPoint(param1);
            }
         }
         return _loc2_;
      }
      
      public function draw(param1:Matrix, param2:Vector.<IGraphicsData>) : void
      {
         var _loc5_:Class = null;
         var _loc6_:BitmapData = null;
         var _loc7_:GraphicsBitmapFill = null;
         var _loc8_:GraphicsSolidFill = null;
         var _loc9_:String = null;
         var _loc10_:String = null;
         var _loc11_:GraphicsSolidFill = null;
         var _loc12_:GraphicsStroke = null;
         var _loc13_:ContourPoint = null;
         var _loc14_:int = 0;
         var _loc15_:Point = null;
         var _loc16_:Point = null;
         var _loc17_:int = 0;
         var _loc18_:ContourPoint = null;
         var _loc19_:Point = null;
         var _loc20_:ContourPoint = null;
         var _loc21_:int = 0;
         var _loc22_:Point = null;
         var _loc23_:ContourPoint = null;
         var _loc24_:Point = null;
         var _loc25_:int = 0;
         var _loc26_:int = 0;
         var _loc3_:GraphicsPath = new GraphicsPath();
         _loc3_.winding = GraphicsPathWinding.NON_ZERO;
         if(this.m_fill != null && this.m_fill.style == "bitmap")
         {
            _loc5_ = getDefinitionByName(this.m_fill.bitmapClass) as Class;
            _loc6_ = new _loc5_();
            _loc7_ = new GraphicsBitmapFill(_loc6_,this.m_fill.mat);
            param2.push(_loc7_);
         }
         else
         {
            _loc8_ = new GraphicsSolidFill();
            _loc8_.alpha = 1;
            _loc8_.color = this.m_fill != null ? uint(this.m_fill.color) : uint(Number("#ff0000"));
            param2.push(_loc8_);
         }
         if(this.m_stroke != null)
         {
            _loc9_ = CapsStyle.NONE;
            if(this.m_stroke.caps == "round")
            {
               _loc9_ = CapsStyle.ROUND;
            }
            else if(this.m_stroke.caps == "square")
            {
               _loc9_ = CapsStyle.SQUARE;
            }
            _loc10_ = JointStyle.ROUND;
            if(this.m_stroke.joints == "bevel")
            {
               _loc10_ = JointStyle.BEVEL;
            }
            else if(this.m_stroke.joints == "mitre")
            {
               _loc10_ = JointStyle.MITER;
            }
            _loc11_ = new GraphicsSolidFill();
            _loc11_.color = this.m_stroke.color;
            _loc11_.alpha = this.m_stroke.alpha;
            _loc12_ = new GraphicsStroke(this.m_stroke.thickness,this.m_stroke.pixelHinting,LineScaleMode.NORMAL,_loc9_,_loc10_,this.m_stroke.miterLimit,_loc11_);
            param2.push(_loc12_);
         }
         param2.push(_loc3_);
         var _loc4_:int = int(this.m_contourPointArray.length);
         if(_loc4_ > 1)
         {
            _loc13_ = this.m_contourPointArray[0];
            _loc14_ = _loc13_.numConnections();
            _loc15_ = _loc13_.evaluate();
            if(_loc14_ > 0)
            {
               _loc15_ = param1.transformPoint(_loc15_);
            }
            else
            {
               _loc15_ = this.m_ptArray[0];
            }
            _loc16_ = _loc15_.clone();
            _loc3_.moveTo(_loc15_.x,_loc15_.y);
            _loc17_ = 1;
            while(_loc17_ < _loc4_)
            {
               _loc18_ = _loc13_.getNextTan();
               _loc19_ = null;
               if(_loc18_ != null)
               {
                  _loc19_ = _loc18_.evaluate();
                  _loc19_ = param1.transformPoint(_loc19_);
               }
               else
               {
                  _loc25_ = (_loc17_ - 1) * 3 + 1;
                  if(_loc25_ >= 0 && _loc25_ < this.m_ptCount)
                  {
                     _loc19_ = this.m_ptArray[_loc25_];
                  }
               }
               if(_loc19_ == null)
               {
                  _loc19_ = _loc15_.clone();
               }
               _loc20_ = this.m_contourPointArray[_loc17_];
               _loc21_ = _loc20_.numConnections();
               _loc22_ = _loc20_.evaluate();
               if(_loc21_ > 0)
               {
                  _loc22_ = param1.transformPoint(_loc22_);
               }
               else
               {
                  _loc22_ = this.m_ptArray[3 * _loc17_];
               }
               _loc23_ = _loc20_.getPrevTan();
               _loc24_ = null;
               if(_loc23_ != null)
               {
                  _loc24_ = _loc23_.evaluate();
                  _loc24_ = param1.transformPoint(_loc24_);
               }
               else
               {
                  _loc26_ = 3 * _loc17_ - 1;
                  if(_loc26_ >= 0 && _loc26_ < this.m_ptCount)
                  {
                     _loc24_ = this.m_ptArray[_loc26_];
                  }
               }
               if(_loc24_ == null)
               {
                  _loc24_ = _loc22_.clone();
               }
               IKUtils.drawCubic(_loc3_,_loc15_,_loc19_,_loc24_,_loc22_);
               _loc13_ = _loc20_;
               _loc14_ = _loc21_;
               _loc15_ = _loc22_;
               _loc17_++;
            }
            if(!_loc16_.equals(_loc15_))
            {
               _loc3_.lineTo(_loc16_.x,_loc16_.y);
            }
         }
         if(this.m_containedContour != null)
         {
            this.m_containedContour.draw(param1,param2);
         }
         if(this.m_nextContour != null)
         {
            this.m_nextContour.draw(param1,param2);
         }
      }
   }
}

